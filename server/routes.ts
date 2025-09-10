import type { Express } from "express";
import { createServer, type Server } from "http";
import { promises as fs } from 'fs';
import { storage } from "./storage";
import { videoDownloader } from "./videoDownloader";
import { insertDownloadSchema, videoInfoRequestSchema, downloadIdParamSchema } from "@shared/schema";
import { z } from "zod";
import path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  // Video download endpoint
  app.post('/api/download', async (req, res) => {
    try {
      // Check if request body exists
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ 
          error: 'Invalid request body',
          message: 'Request body must be valid JSON with url and quality fields'
        });
      }

      const { url, quality } = insertDownloadSchema.parse(req.body);
      
      // Create download record
      const download = await storage.createDownload({ url, quality });
      
      // Return download ID immediately
      res.json({ id: download.id, status: 'processing' });
      
      // Start download process in background
      processDownload(download.id, url, quality);
      
    } catch (error) {
      if (error instanceof z.ZodError) {
        // Provide user-friendly error messages for validation failures
        const firstError = error.errors[0];
        if (firstError?.message.includes('supported platform')) {
          return res.status(403).json({ 
            error: 'Unsupported platform',
            message: firstError.message,
            supportedPlatforms: ['YouTube', 'TikTok', 'Instagram', 'Twitter/X', 'Facebook', 'Vimeo', 'Dailymotion', 'Twitch']
          });
        }
        res.status(400).json({ 
          error: 'Invalid request data', 
          message: firstError?.message || 'Validation failed',
          details: error.errors 
        });
      } else {
        console.error('Download creation error:', error);
        res.status(500).json({ error: 'Failed to start download' });
      }
    }
  });

  // Get download status
  app.get('/api/download/:id', async (req, res) => {
    try {
      // Validate download ID format
      const { id } = downloadIdParamSchema.parse(req.params);
      
      const download = await storage.getDownload(id);
      if (!download) {
        return res.status(404).json({ error: 'Download not found' });
      }
      res.json(download);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: 'Invalid download ID', 
          message: 'Download ID must be a valid UUID' 
        });
      }
      console.error('Download status error:', error);
      res.status(500).json({ error: 'Failed to get download status' });
    }
  });

  // Download file endpoint
  app.get('/api/download/:id/file', async (req, res) => {
    try {
      // Validate download ID format
      const { id } = downloadIdParamSchema.parse(req.params);
      
      const download = await storage.getDownload(id);
      if (!download || download.status !== 'completed' || !download.filename) {
        return res.status(404).json({ error: 'File not available' });
      }

      // SECURITY: Sanitize filename to prevent path traversal attacks
      const sanitizedFilename = path.basename(download.filename);
      if (!sanitizedFilename || sanitizedFilename === '.' || sanitizedFilename === '..') {
        return res.status(400).json({ error: 'Invalid filename' });
      }

      // SECURITY: Ensure file is within downloads directory
      const downloadsDir = path.join(process.cwd(), 'downloads');
      const filepath = path.join(downloadsDir, sanitizedFilename);
      
      // Additional security check: ensure resolved path is still within downloads directory
      const resolvedPath = path.resolve(filepath);
      const resolvedDownloadsDir = path.resolve(downloadsDir);
      if (!resolvedPath.startsWith(resolvedDownloadsDir + path.sep) && resolvedPath !== resolvedDownloadsDir) {
        return res.status(400).json({ error: 'Access denied' });
      }
      
      // Check if file exists
      try {
        await fs.access(filepath);
      } catch {
        return res.status(404).json({ error: 'File not found' });
      }

      // SECURITY: Sanitize filename for Content-Disposition header to prevent header injection
      const safeFilename = sanitizedFilename
        .replace(/[^\w\-_\. ]/g, '_') // Replace unsafe characters with underscore
        .replace(/\s+/g, '_'); // Replace spaces with underscores
      
      // Set headers for download
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('X-Content-Type-Options', 'nosniff'); // Additional security header
      
      // Stream the file using the sanitized path
      res.sendFile(filepath, { root: '' }, (err) => {
        if (err) {
          console.error('File send error:', err);
        } else {
          // Clean up file after successful download
          setTimeout(() => {
            videoDownloader.cleanup(filepath);
          }, 5000); // 5 second delay to ensure download completes
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: 'Invalid download ID', 
          message: 'Download ID must be a valid UUID' 
        });
      }
      console.error('File serve error:', error);
      res.status(500).json({ error: 'Failed to serve file' });
    }
  });

  // Get video info endpoint (for preview)
  app.post('/api/video-info', async (req, res) => {
    try {
      // Check if request body exists
      if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({ 
          error: 'Invalid request body',
          message: 'Request body must be valid JSON with url field'
        });
      }

      const { url } = videoInfoRequestSchema.parse(req.body);
      
      const info = await videoDownloader.getVideoInfo(url);
      if (!info) {
        return res.status(400).json({ error: 'Unable to fetch video information' });
      }
      
      res.json(info);
    } catch (error) {
      if (error instanceof z.ZodError) {
        // Provide user-friendly error messages for validation failures
        const firstError = error.errors[0];
        if (firstError?.message.includes('supported platform')) {
          return res.status(403).json({ 
            error: 'Unsupported platform',
            message: firstError.message,
            supportedPlatforms: ['YouTube', 'TikTok', 'Instagram', 'Twitter/X', 'Facebook', 'Vimeo', 'Dailymotion', 'Twitch']
          });
        }
        res.status(400).json({ 
          error: 'Invalid request data', 
          message: firstError?.message || 'Validation failed',
          details: error.errors 
        });
      } else {
        console.error('Video info fetch error:', error);
        res.status(400).json({ error: 'Unable to fetch video information from this URL' });
      }
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

// Background download processor
async function processDownload(downloadId: string, url: string, quality: string) {
  try {
    // Update status to downloading
    await storage.updateDownload(downloadId, { status: 'downloading' });
    
    // Perform the download
    const result = await videoDownloader.downloadVideo(url, quality);
    
    if (result.success) {
      // Update with success
      await storage.updateDownload(downloadId, {
        status: 'completed',
        filename: result.filename,
        filesize: result.filesize,
        completedAt: new Date()
      });
      console.log(`Download completed successfully: ${result.filename}`);
    } else {
      // Update with error
      await storage.updateDownload(downloadId, {
        status: 'error',
        error: result.error
      });
      console.log(`Download failed: ${result.error}`);
    }
  } catch (error) {
    console.error('Download processing error:', error);
    try {
      // Update with error
      await storage.updateDownload(downloadId, {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } catch (updateError) {
      console.error('Failed to update download status:', updateError);
    }
  }
}
