# Video Downloader Application

## Overview

This is a free online video downloader application that allows users to download videos from popular platforms like YouTube, TikTok, Instagram, Twitter, Facebook, Vimeo, and more. The application features a modern, clean interface with support for multiple video quality options and real-time download progress tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design system following productivity tool aesthetics
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Theme System**: Custom theme provider supporting light/dark mode with CSS variables

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with async download processing
- **File Handling**: Local file system storage with download directory management
- **Video Processing**: yt-dlp integration for video extraction and downloading
- **Error Handling**: Comprehensive error handling with user-friendly messages

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Download tracking with status, metadata, and file information
- **Session Storage**: In-memory storage for development with interface for database migration
- **File Storage**: Local filesystem for downloaded video files

### Security & Validation
- **Input Validation**: Zod schema validation for all API endpoints
- **SSRF Protection**: Domain allowlist for supported platforms to prevent malicious requests
- **Platform Restrictions**: Explicit allowlist of supported video platforms for security

### Download Processing System
- **Async Processing**: Background download processing with status polling
- **Progress Tracking**: Real-time download status updates (processing, downloading, completed, error)
- **Quality Selection**: Multiple video quality options with format selection
- **Metadata Extraction**: Video title, duration, thumbnail, and format information
- **File Management**: Automatic file cleanup and organization

### Component Architecture
- **Modular Design**: Reusable UI components with consistent styling
- **Form Handling**: React Hook Form with Zod validation
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints
- **Accessibility**: ARIA compliant components with keyboard navigation
- **Animation System**: CSS animations and transitions for enhanced UX

## External Dependencies

### Core Technologies
- **React 18**: Frontend framework with modern hooks and concurrent features
- **TypeScript**: Type safety and developer experience
- **Vite**: Fast build tool and development server
- **Express.js**: Backend web framework
- **Drizzle ORM**: Type-safe database operations

### Database & Storage
- **PostgreSQL**: Primary database via Neon serverless
- **@neondatabase/serverless**: Serverless PostgreSQL driver

### UI & Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **React Icons**: Additional icon sets for platform logos

### Video Processing
- **yt-dlp**: Video extraction and downloading (external binary dependency)
- **ffmpeg**: Video format conversion and processing
- **Child Process**: Node.js subprocess management for video processing

### Development Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Autoprefixer
- **TSX**: TypeScript execution for development

### Validation & Forms
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Form state management and validation
- **@hookform/resolvers**: Zod integration for form validation

### State Management
- **TanStack Query**: Server state management and caching
- **React Context**: Local state management for theme and UI state

### Development Environment
- **Replit Integration**: Development environment setup and deployment
- **Cartographer**: Development tooling for Replit environment

## Current Platform Status

### Supported Platforms
- **YouTube**: Limited due to platform restrictions and anti-bot measures
- **TikTok**: Full support for public videos
- **Instagram**: Support for public posts and reels
- **Twitter/X**: Support for video tweets
- **Facebook**: Limited support for public videos
- **Vimeo**: Full support for public videos
- **Dailymotion**: Full support
- **Twitch**: Support for clips and highlights

### Known Limitations
- **YouTube Restrictions**: YouTube has implemented strict anti-bot measures that currently prevent most programmatic downloads. This affects signature extraction and results in 403 Forbidden errors.
- **Platform Variability**: Video availability and download success varies by platform and individual video settings.
- **Quality Limitations**: Some platforms may not offer all quality options for all videos.

### Security Measures
- **SSRF Protection**: Domain allowlist prevents unauthorized URL access
- **URL Validation**: Comprehensive validation for supported platforms only
- **File Security**: Path sanitization and secure file serving
- **Request Validation**: Zod schema validation for all API endpoints
- **TLS Security**: Proper certificate verification (no bypasses)