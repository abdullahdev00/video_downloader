import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const downloads = pgTable("downloads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  quality: text("quality").notNull(),
  status: text("status").notNull(), // 'processing', 'downloading', 'completed', 'error'
  filename: text("filename"),
  filesize: integer("filesize"),
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// SECURITY: Domain allowlist for supported platforms to prevent SSRF attacks
const ALLOWED_DOMAINS = [
  // YouTube
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  // TikTok
  'tiktok.com',
  'www.tiktok.com',
  'm.tiktok.com',
  'vm.tiktok.com',
  // Instagram
  'instagram.com',
  'www.instagram.com',
  // Twitter/X
  'twitter.com',
  'www.twitter.com',
  'm.twitter.com',
  'x.com',
  'www.x.com',
  // Facebook
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'fb.watch',
  // Vimeo
  'vimeo.com',
  'www.vimeo.com',
  'player.vimeo.com',
  // Dailymotion
  'dailymotion.com',
  'www.dailymotion.com',
  'dai.ly',
  // Twitch
  'twitch.tv',
  'www.twitch.tv',
  'clips.twitch.tv'
];

// URL validation schema with SSRF protection
const urlSchema = z.string()
  .url({ message: "Invalid URL format" })
  .refine((url) => {
    try {
      const parsedUrl = new URL(url);
      const hostname = parsedUrl.hostname.toLowerCase();
      
      // Check if the domain is in our allowlist
      const isAllowed = ALLOWED_DOMAINS.some(domain => 
        hostname === domain || hostname.endsWith('.' + domain)
      );
      
      return isAllowed;
    } catch {
      return false;
    }
  }, {
    message: "URL must be from a supported platform (YouTube, TikTok, Instagram, Twitter/X, Facebook, Vimeo, Dailymotion, or Twitch)"
  });

// Quality validation schema
const qualitySchema = z.enum(['1080p', '720p', '480p', '360p', 'audio', 'best'], {
  errorMap: () => ({ message: "Quality must be one of: 1080p, 720p, 480p, 360p, audio, or best" })
});

export const insertDownloadSchema = z.object({
  url: urlSchema,
  quality: qualitySchema,
});

// Video info request schema (also needs URL validation)
export const videoInfoRequestSchema = z.object({
  url: urlSchema,
});

// UUID validation schema for download IDs
export const uuidSchema = z.string().uuid({ 
  message: "Invalid download ID format" 
});

// Path parameter schemas
export const downloadIdParamSchema = z.object({
  id: uuidSchema,
});

export type InsertDownload = z.infer<typeof insertDownloadSchema>;
export type Download = typeof downloads.$inferSelect;
