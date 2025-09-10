import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

export interface VideoInfo {
  title: string;
  duration: number;
  thumbnail: string;
  formats: VideoFormat[];
}

export interface VideoFormat {
  quality: string;
  format_id: string;
  ext: string;
  filesize?: number;
}

export interface DownloadResult {
  success: boolean;
  filename?: string;
  filepath?: string;
  filesize?: number;
  error?: string;
}

class VideoDownloader {
  private downloadDir: string;

  constructor() {
    this.downloadDir = join(process.cwd(), 'downloads');
    this.ensureDownloadDir();
  }

  private async ensureDownloadDir() {
    try {
      await fs.access(this.downloadDir);
    } catch {
      await fs.mkdir(this.downloadDir, { recursive: true });
    }
  }

  async getVideoInfo(url: string): Promise<VideoInfo | null> {
    return new Promise((resolve, reject) => {
      const args = [
        '--dump-json',
        '--no-download',
        '--format', 'best',
        url
      ];

      const ytdlp = spawn('yt-dlp', args);
      let output = '';
      let error = '';

      ytdlp.stdout.on('data', (data) => {
        output += data.toString();
      });

      ytdlp.stderr.on('data', (data) => {
        error += data.toString();
      });

      ytdlp.on('close', (code) => {
        if (code === 0) {
          try {
            const info = JSON.parse(output);
            resolve({
              title: info.title || 'Unknown',
              duration: info.duration || 0,
              thumbnail: info.thumbnail || '',
              formats: info.formats?.map((f: any) => ({
                quality: f.height ? `${f.height}p` : f.format_note || 'unknown',
                format_id: f.format_id,
                ext: f.ext,
                filesize: f.filesize
              })) || []
            });
          } catch (parseError) {
            reject(new Error('Failed to parse video info'));
          }
        } else {
          reject(new Error(`yt-dlp failed: ${error}`));
        }
      });
    });
  }

  async downloadVideo(url: string, quality: string): Promise<DownloadResult> {
    const uniqueId = randomUUID();
    const filename = `${uniqueId}_%(title)s.%(ext)s`;
    const outputPath = join(this.downloadDir, filename);

    return new Promise((resolve) => {
      const formatSelector = this.getFormatSelector(quality);
      const args = [
        '--format', formatSelector,
        '--output', outputPath,
        '--no-playlist',
        '--embed-thumbnail',
        '--add-metadata',
        '--restrict-filenames', // Ensures safe filename characters
        url
      ];

      const ytdlp = spawn('yt-dlp', args);
      let error = '';
      let stdoutBuffer = '';
      const detectedFiles: string[] = [];

      ytdlp.stdout.on('data', (data) => {
        const output = data.toString();
        stdoutBuffer += output;
        
        // Multiple patterns to detect filenames from yt-dlp output
        const patterns = [
          /\[download\] Destination: (.+)/g,
          /\[download\] (.+) has already been downloaded/g,
          /\[Merger\] Merging formats into "(.+)"/g,
          /\[ffmpeg\] Merging formats into "(.+)"/g,
          /\[download\] (.+\.(?:mp4|webm|mkv|avi|mov|flv|mp3|m4a|ogg|wav))/gi
        ];

        // Extract potential filenames using multiple patterns
        patterns.forEach(pattern => {
          let match;
          while ((match = pattern.exec(output)) !== null) {
            const detectedPath = match[1].trim();
            if (detectedPath && !detectedFiles.includes(detectedPath)) {
              detectedFiles.push(detectedPath);
            }
          }
        });
      });

      ytdlp.stderr.on('data', (data) => {
        error += data.toString();
      });

      ytdlp.on('close', async (code) => {
        if (code === 0) {
          try {
            // Find the actual downloaded file using multiple methods
            const downloadedFile = await this.findDownloadedFile(uniqueId, detectedFiles);
            
            if (downloadedFile) {
              const stats = await fs.stat(downloadedFile);
              resolve({
                success: true,
                filename: downloadedFile.split('/').pop() || '',
                filepath: downloadedFile,
                filesize: stats.size
              });
            } else {
              resolve({
                success: false,
                error: 'Could not locate downloaded file'
              });
            }
          } catch (statError) {
            console.error('File stat error:', statError);
            resolve({
              success: false,
              error: 'Downloaded file verification failed'
            });
          }
        } else {
          resolve({
            success: false,
            error: error || 'Download failed'
          });
        }
      });
    });
  }

  /**
   * Robust method to find the downloaded file using multiple approaches
   */
  private async findDownloadedFile(uniqueId: string, detectedFiles: string[]): Promise<string | null> {
    // Method 1: Check detected files from stdout parsing
    for (const filePath of detectedFiles) {
      try {
        await fs.access(filePath);
        // Verify it's in our download directory for security
        if (filePath.startsWith(this.downloadDir)) {
          return filePath;
        }
      } catch {
        // File doesn't exist or can't access, continue
      }
    }

    // Method 2: Scan download directory for files with our unique ID
    try {
      const files = await fs.readdir(this.downloadDir);
      const matchingFiles = files.filter(file => file.startsWith(uniqueId));
      
      if (matchingFiles.length > 0) {
        // Sort by modification time, get the most recent
        const filesWithStats = await Promise.all(
          matchingFiles.map(async (file) => {
            const filePath = join(this.downloadDir, file);
            const stats = await fs.stat(filePath);
            return { filePath, mtime: stats.mtime };
          })
        );
        
        filesWithStats.sort((a, b) => b.mtime.getTime() - a.mtime.getTime());
        return filesWithStats[0].filePath;
      }
    } catch (error) {
      console.error('Error scanning download directory:', error);
    }

    // Method 3: Last resort - find any recent file in download directory
    try {
      const files = await fs.readdir(this.downloadDir);
      const now = Date.now();
      const recentThreshold = 60000; // 1 minute
      
      for (const file of files) {
        const filePath = join(this.downloadDir, file);
        const stats = await fs.stat(filePath);
        
        // Check if file was created/modified recently (within 1 minute)
        if (now - stats.mtime.getTime() < recentThreshold) {
          return filePath;
        }
      }
    } catch (error) {
      console.error('Error in fallback file detection:', error);
    }

    return null;
  }

  private getFormatSelector(quality: string): string {
    switch (quality) {
      case '1080p':
        return 'best[height<=1080]';
      case '720p':
        return 'best[height<=720]';
      case '480p':
        return 'best[height<=480]';
      case '360p':
        return 'best[height<=360]';
      case 'audio':
        return 'bestaudio/best';
      default:
        return 'best';
    }
  }

  async cleanup(filepath: string): Promise<void> {
    try {
      await fs.unlink(filepath);
    } catch (error) {
      console.error('Failed to cleanup file:', error);
    }
  }
}

export const videoDownloader = new VideoDownloader();