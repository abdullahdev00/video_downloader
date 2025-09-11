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
        '--format', 'best[ext=mp4]/best',
        '--ignore-errors',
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
        if (code === 0 && output.trim()) {
          try {
            // Handle multiple JSON objects (one per line)
            const lines = output.trim().split('\n');
            const lastValidLine = lines.reverse().find(line => {
              try {
                JSON.parse(line);
                return true;
              } catch {
                return false;
              }
            });
            
            if (lastValidLine) {
              const info = JSON.parse(lastValidLine);
              // Always provide standard quality options regardless of what's available
              const standardQualities = ['1080p', '720p', '480p', '360p', '144p', 'audio'];
              
              resolve({
                title: info.title || 'Unknown',
                duration: info.duration || 0,
                thumbnail: info.thumbnail || '',
                formats: standardQualities.map(quality => ({
                  quality: quality,
                  format_id: quality,
                  ext: 'mp4',
                  filesize: undefined
                }))
              });
            } else {
              reject(new Error('No valid video info found'));
            }
          } catch (parseError) {
            console.error('Parse error:', parseError);
            reject(new Error('Failed to parse video info'));
          }
        } else {
          reject(new Error(`Unable to fetch video information: ${error || 'Unknown error'}`));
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
      
      // Enhanced args for better platform support
      const args = [
        '--format', formatSelector,
        '--output', outputPath,
        '--no-playlist',
        '--restrict-filenames',
        '--no-warnings',
        '--extractor-retries', '3',
        '--fragment-retries', '3',
        '--retry-sleep', '1',
        '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        '--referer', url,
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
        console.log(`yt-dlp process finished with code: ${code}`);
        console.log('yt-dlp stdout:', stdoutBuffer);
        console.log('yt-dlp stderr:', error);
        console.log('Detected files:', detectedFiles);
        
        if (code === 0) {
          try {
            // Find the actual downloaded file using multiple methods
            const downloadedFile = await this.findDownloadedFile(uniqueId, detectedFiles);
            
            if (downloadedFile) {
              // Check if transcoding is needed for Windows compatibility
              const transcodedFile = await this.ensureWindowsCompatibility(downloadedFile);
              const stats = await fs.stat(transcodedFile);
              console.log(`Successfully downloaded file: ${transcodedFile} (${stats.size} bytes)`);
              resolve({
                success: true,
                filename: transcodedFile.split('/').pop() || '',
                filepath: transcodedFile,
                filesize: stats.size
              });
            } else {
              console.error('Could not locate downloaded file after successful yt-dlp execution');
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
          // Provide more user-friendly error messages
          let userError = 'Download failed';
          
          if (error.includes('nsig extraction failed') || error.includes('Signature extraction failed')) {
            userError = 'YouTube has implemented new restrictions that are currently blocking video downloads. This is a temporary issue affecting many downloaders. Please try again later or use a different video platform.';
          } else if (error.includes('HTTP Error 403') && (url.includes('youtube.com') || url.includes('youtu.be'))) {
            userError = 'YouTube videos cannot be downloaded due to platform restrictions. Please try TikTok, Instagram, or other supported platforms.';
          } else if (error.includes('Video unavailable')) {
            userError = 'This video is no longer available or has been removed.';
          } else if (error.includes('Requested format is not available')) {
            userError = 'The requested video quality is not available. Please try a different quality option.';
          } else if (error.includes('Private video')) {
            userError = 'This is a private video and cannot be downloaded.';
          } else if (error.includes('HTTP Error 403')) {
            userError = 'Access to this video is restricted. It may be region-blocked or require authentication.';
          } else if (error.includes('HTTP Error 404')) {
            userError = 'Video not found. Please check the URL and try again.';
          } else if (error.includes('network') || error.includes('timeout')) {
            userError = 'Network error occurred. Please check your internet connection and try again.';
          }
          
          resolve({
            success: false,
            error: userError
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
    // Format selector that prefers MP4 with standard codecs for better Windows compatibility
    switch (quality) {
      case '1080p':
        return 'best[height<=1080][ext=mp4][vcodec^=avc1]/best[height<=1080][ext=mp4]/best[height<=1080]/best';
      case '720p':
        return 'best[height<=720][ext=mp4][vcodec^=avc1]/best[height<=720][ext=mp4]/best[height<=720]/best';  
      case '480p':
        return 'best[height<=480][ext=mp4][vcodec^=avc1]/best[height<=480][ext=mp4]/best[height<=480]/best';
      case '360p':
        return 'best[height<=360][ext=mp4][vcodec^=avc1]/best[height<=360][ext=mp4]/best[height<=360]/best';
      case '144p':
        return 'worst[height>=144][ext=mp4][vcodec^=avc1]/worst[height>=144][ext=mp4]/worst[height>=144]/worst';
      case 'audio':
        return 'bestaudio[ext=m4a]/bestaudio/best';
      default:
        return 'best[ext=mp4][vcodec^=avc1]/best[ext=mp4]/best';
    }
  }

  /**
   * Ensures Windows compatibility by checking video codec and container format
   */
  private async ensureWindowsCompatibility(filepath: string): Promise<string> {
    try {
      // Check video codec and container format
      const codecInfo = await this.getVideoCodec(filepath);
      const containerInfo = await this.getContainerFormat(filepath);
      
      console.log(`Video codec: ${codecInfo}, Container: ${containerInfo}`);
      
      // Check if this is audio-only file
      const isAudioOnly = await this.isAudioOnlyFile(filepath);
      
      if (isAudioOnly) {
        console.log('Audio-only file detected - handling separately');
        return await this.ensureAudioCompatibility(filepath);
      }
      
      // Generate safe MP4 output path (never same as input)
      const basePath = filepath.replace(/\.[^.]*$/, '');
      const tempMp4Path = `${basePath}.win.mp4`;
      
      // Determine if processing is needed
      const needsTranscode = codecInfo !== 'h264';
      const needsRemux = containerInfo !== 'mp4' && !needsTranscode;
      
      if (needsTranscode) {
        console.log('Transcoding to H.264/AAC MP4 for Windows compatibility...');
        const result = await this.transcodeToH264(filepath, tempMp4Path);
        await this.verifyWindowsCompatibility(result);
        return result;
      } else if (needsRemux) {
        console.log('Remuxing to MP4 container for Windows compatibility...');
        const result = await this.remuxToMp4(filepath, tempMp4Path);
        await this.verifyWindowsCompatibility(result);
        return result;
      } else if (!filepath.endsWith('.mp4')) {
        // Already H.264 + MP4 container but wrong extension
        await fs.rename(filepath, tempMp4Path);
        return tempMp4Path;
      }
      
      return filepath;
    } catch (error) {
      console.error('Error ensuring Windows compatibility:', error);
      throw new Error(`Failed to ensure Windows compatibility: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get video codec using ffprobe
   */
  private async getVideoCodec(filepath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const ffprobe = spawn('ffprobe', [
        '-v', 'quiet',
        '-select_streams', 'v:0',
        '-show_entries', 'stream=codec_name',
        '-of', 'csv=s=x:p=0',
        filepath
      ]);

      let output = '';
      ffprobe.stdout.on('data', (data) => {
        output += data.toString();
      });

      ffprobe.on('close', (code) => {
        if (code === 0) {
          resolve(output.trim());
        } else {
          reject(new Error(`ffprobe failed with code ${code}`));
        }
      });
    });
  }

  /**
   * Get container format using ffprobe
   */
  private async getContainerFormat(filepath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const ffprobe = spawn('ffprobe', [
        '-v', 'quiet',
        '-show_entries', 'format=format_name',
        '-of', 'csv=s=x:p=0',
        filepath
      ]);

      let output = '';
      ffprobe.stdout.on('data', (data) => {
        output += data.toString();
      });

      ffprobe.on('close', (code) => {
        if (code === 0) {
          const format = output.trim().toLowerCase();
          // Extract main container format
          if (format.includes('mp4')) {
            resolve('mp4');
          } else if (format.includes('webm')) {
            resolve('webm');
          } else if (format.includes('mkv') || format.includes('matroska')) {
            resolve('mkv');
          } else {
            resolve(format.split(',')[0]);
          }
        } else {
          reject(new Error(`ffprobe failed with code ${code}`));
        }
      });
    });
  }

  /**
   * Transcode video to H.264/AAC MP4 for Windows compatibility
   */
  private async transcodeToH264(inputFile: string, outputFile: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-i', inputFile,
        '-c:v', 'libx264',
        '-preset', 'medium', 
        '-crf', '20',
        '-pix_fmt', 'yuv420p',
        '-profile:v', 'high',
        '-level', '4.1',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-movflags', '+faststart',
        '-map', '0',
        '-sn', // no subtitles
        '-y', // overwrite output
        outputFile
      ]);

      let errorOutput = '';
      ffmpeg.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      ffmpeg.on('close', async (code) => {
        if (code === 0) {
          try {
            // Remove original file and return MP4 path
            await fs.unlink(inputFile);
            resolve(outputFile);
          } catch (error) {
            reject(new Error(`File cleanup failed: ${error}`));
          }
        } else {
          console.error('ffmpeg transcoding failed:', errorOutput);
          reject(new Error(`Transcoding failed: ${errorOutput.slice(-200)}`));
        }
      });
    });
  }

  /**
   * Remux video to MP4 container (when codec is already H.264)
   */
  private async remuxToMp4(inputFile: string, outputFile: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-i', inputFile,
        '-c:v', 'copy', // copy video stream
        '-c:a', 'aac',   // re-encode audio to AAC
        '-b:a', '192k',
        '-movflags', '+faststart',
        '-map', '0',
        '-sn', // no subtitles
        '-y', // overwrite output
        outputFile
      ]);

      let errorOutput = '';
      ffmpeg.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      ffmpeg.on('close', async (code) => {
        if (code === 0) {
          try {
            // Remove original file and return MP4 path
            await fs.unlink(inputFile);
            resolve(outputFile);
          } catch (error) {
            reject(new Error(`File cleanup failed: ${error}`));
          }
        } else {
          console.error('ffmpeg remuxing failed:', errorOutput);
          reject(new Error(`Remuxing failed: ${errorOutput.slice(-200)}`));
        }
      });
    });
  }

  /**
   * Check if file is audio-only
   */
  private async isAudioOnlyFile(filepath: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const ffprobe = spawn('ffprobe', [
        '-v', 'quiet',
        '-show_entries', 'stream=codec_type',
        '-of', 'csv=s=x:p=0',
        filepath
      ]);

      let output = '';
      ffprobe.stdout.on('data', (data) => {
        output += data.toString();
      });

      ffprobe.on('close', (code) => {
        if (code === 0) {
          const streams = output.trim().split('\n');
          const hasVideo = streams.some(stream => stream.includes('video'));
          resolve(!hasVideo);
        } else {
          reject(new Error(`ffprobe failed with code ${code}`));
        }
      });
    });
  }

  /**
   * Ensure audio compatibility for audio-only files
   */
  private async ensureAudioCompatibility(filepath: string): Promise<string> {
    const audioCodec = await this.getAudioCodec(filepath);
    console.log(`Audio codec detected: ${audioCodec}`);
    
    if (audioCodec === 'aac') {
      // Already AAC - just ensure correct extension
      const m4aPath = filepath.replace(/\.[^.]*$/, '.m4a');
      if (!filepath.endsWith('.m4a')) {
        await fs.rename(filepath, m4aPath);
      }
      return m4aPath;
    } else {
      // Convert to AAC
      const m4aPath = filepath.replace(/\.[^.]*$/, '.m4a');
      return await this.convertToAAC(filepath, m4aPath);
    }
  }

  /**
   * Get audio codec using ffprobe
   */
  private async getAudioCodec(filepath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const ffprobe = spawn('ffprobe', [
        '-v', 'quiet',
        '-select_streams', 'a:0',
        '-show_entries', 'stream=codec_name',
        '-of', 'csv=s=x:p=0',
        filepath
      ]);

      let output = '';
      ffprobe.stdout.on('data', (data) => {
        output += data.toString();
      });

      ffprobe.on('close', (code) => {
        if (code === 0) {
          resolve(output.trim());
        } else {
          reject(new Error(`ffprobe failed with code ${code}`));
        }
      });
    });
  }

  /**
   * Convert audio to AAC format
   */
  private async convertToAAC(inputFile: string, outputFile: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-i', inputFile,
        '-vn', // no video
        '-c:a', 'aac',
        '-b:a', '192k',
        '-y', // overwrite output
        outputFile
      ]);

      let errorOutput = '';
      ffmpeg.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      ffmpeg.on('close', async (code) => {
        if (code === 0) {
          try {
            await fs.unlink(inputFile);
            resolve(outputFile);
          } catch (error) {
            reject(new Error(`File cleanup failed: ${error}`));
          }
        } else {
          console.error('ffmpeg audio conversion failed:', errorOutput);
          reject(new Error(`Audio conversion failed: ${errorOutput.slice(-200)}`));
        }
      });
    });
  }

  /**
   * Verify that the final file is Windows compatible
   */
  private async verifyWindowsCompatibility(filepath: string): Promise<void> {
    if (filepath.endsWith('.m4a')) {
      // Audio file verification
      const audioCodec = await this.getAudioCodec(filepath);
      if (audioCodec !== 'aac') {
        throw new Error(`Audio verification failed - codec: ${audioCodec}, expected: aac`);
      }
      console.log('✓ Windows compatibility verified: AAC audio');
    } else {
      // Video file verification
      const codec = await this.getVideoCodec(filepath);
      const container = await this.getContainerFormat(filepath);
      const audioCodec = await this.getAudioCodec(filepath);
      
      if (codec !== 'h264' || container !== 'mp4' || audioCodec !== 'aac') {
        throw new Error(`Verification failed - video: ${codec}, container: ${container}, audio: ${audioCodec}`);
      }
      
      console.log('✓ Windows compatibility verified: H.264/AAC/MP4');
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