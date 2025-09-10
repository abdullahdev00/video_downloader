# Video Downloader Website Design Guidelines

## Design Approach: Reference-Based (Productivity Tools)
**Inspiration**: Clean, utility-focused design similar to tools like Notion or Linear, emphasizing efficiency and ease of use.
**Justification**: This is a utility-focused application where user efficiency and clear functionality are paramount over visual flair.

## Core Design Elements

### Color Palette
**Light Mode:**
- Primary: 239 84% 67% (Modern blue for trust and reliability)
- Surface: 0 0% 98% (Clean background)
- Text: 220 13% 18% (High contrast dark gray)

**Dark Mode:**
- Primary: 239 84% 67% (Same blue, works well on dark)
- Surface: 220 13% 18% (Deep charcoal background)
- Text: 0 0% 95% (High contrast light gray)

**Accent Colors:**
- Success: 142 71% 45% (Green for successful downloads)
- Warning: 38 92% 50% (Orange for processing states)
- Error: 0 84% 60% (Red for failed downloads)

### Typography
- **Primary Font**: Inter (Google Fonts)
- **Headings**: 600-700 weight, generous line height
- **Body**: 400-500 weight, optimized for readability
- **UI Elements**: 500 weight for buttons and labels

### Layout System
**Tailwind Spacing Units**: Consistent use of 4, 8, 12, and 16 units (p-4, m-8, gap-12, etc.)
- Tight spacing (4) for related elements
- Medium spacing (8) for component separation  
- Large spacing (12-16) for section breaks

### Component Library

#### Core Components
- **Input Field**: Large, prominent URL input with rounded corners
- **Download Button**: Primary color, generous padding, clear call-to-action
- **Quality Selector**: Clean dropdown for video resolution options
- **Progress Bar**: Animated progress indicator with percentage
- **Status Cards**: Color-coded cards for success/error states

#### Navigation
- Simple header with logo/title
- Minimal navigation (About, FAQ, Contact)
- Clean footer with links and disclaimers

#### Data Display
- **Platform Icons**: Small platform indicators (YouTube, TikTok, etc.)
- **Download History**: Clean list view of recent downloads
- **File Info Cards**: Video thumbnail, title, size, format details

### Layout Structure
**Single Page Application:**
1. **Header**: Clean navigation bar with site logo
2. **Hero Section**: Centered URL input and download button
3. **Features Section**: 3-column grid showing supported platforms
4. **How It Works**: Simple 3-step process illustration
5. **Footer**: Links and legal information

### Visual Treatment
- **Minimal Design**: Clean, uncluttered interface focusing on core functionality
- **Subtle Shadows**: Light drop shadows for depth without distraction
- **Rounded Corners**: 8px border radius for modern, friendly appearance
- **Generous Whitespace**: Breathing room between elements

### Interactions
- **Hover States**: Subtle color transitions on interactive elements
- **Loading States**: Smooth progress indicators and skeleton loaders
- **Error Handling**: Clear, helpful error messages with suggested actions
- **Success States**: Confirmation messages with download links

## Images
**No Large Hero Image**: Keep the design clean and functional without distracting hero imagery. Use small platform logos (YouTube, TikTok, Instagram icons) in the features section to show supported platforms.

**Icon Usage**: Heroicons for UI elements, platform-specific icons for supported services.

This design prioritizes clarity, trust, and ease of use while maintaining a modern, professional appearance suitable for a utility-focused video downloading service.