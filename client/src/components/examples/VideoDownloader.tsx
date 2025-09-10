import { VideoDownloader } from '../VideoDownloader'
import { ThemeProvider } from '../ThemeProvider'

export default function VideoDownloaderExample() {
  return (
    <ThemeProvider>
      <div className="p-8 bg-background min-h-screen">
        <VideoDownloader />
      </div>
    </ThemeProvider>
  )
}