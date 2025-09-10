import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Download, Loader2 } from "lucide-react"

type DownloadStatus = "idle" | "processing" | "downloading" | "success" | "error"

export function VideoDownloader() {
  const [url, setUrl] = useState("")
  const [quality, setQuality] = useState("720p")
  const [status, setStatus] = useState<DownloadStatus>("idle")
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState("")

  const handleDownload = async () => {
    if (!url.trim()) {
      setError("Please enter a valid video URL")
      return
    }

    setStatus("processing")
    setError("")
    setProgress(0)

    // Simulate processing
    setTimeout(() => {
      setStatus("downloading")
      
      // Simulate download progress
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval)
            setStatus("success")
            return 100
          }
          return prev + 10
        })
      }, 200)
    }, 1000)
  }

  const resetDownload = () => {
    setStatus("idle")
    setProgress(0)
    setError("")
    setUrl("")
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <Card className="backdrop-blur-sm bg-card/80 border-2 animate-pulse-glow hover:shadow-2xl transition-all duration-500">
        <CardContent className="p-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="video-url" className="text-sm font-semibold text-foreground">
                🔗 Video URL
              </label>
              <Input
                id="video-url"
                type="url"
                placeholder="✨ Paste your video URL here (YouTube, TikTok, Instagram, etc.)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={status === "processing" || status === "downloading"}
                className="h-12 border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 focus:border-purple-400 dark:focus:border-purple-600 transition-all duration-300 focus:shadow-lg text-base"
                data-testid="input-video-url"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="quality" className="text-sm font-semibold text-foreground">
                ⚡ Quality Selection
              </label>
              <Select value={quality} onValueChange={setQuality} disabled={status === "processing" || status === "downloading"}>
                <SelectTrigger 
                  className="h-12 border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 hover:border-purple-400 dark:hover:border-purple-600 transition-all duration-300 hover:shadow-lg animate-pulse-glow"
                  data-testid="select-quality"
                >
                  <SelectValue placeholder="🎬 Choose video quality" />
                </SelectTrigger>
                <SelectContent className="border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-white to-purple-50 dark:from-gray-900 dark:to-purple-900/20 backdrop-blur-sm">
                  <SelectItem value="1080p" className="cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors duration-200 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">🎯</span>
                      <div>
                        <div className="font-semibold">1080p (Full HD)</div>
                        <div className="text-xs text-muted-foreground">Best quality, larger file</div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="720p" className="cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors duration-200 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">⭐</span>
                      <div>
                        <div className="font-semibold">720p (HD)</div>
                        <div className="text-xs text-muted-foreground">Good quality, balanced size</div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="480p" className="cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors duration-200 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">📱</span>
                      <div>
                        <div className="font-semibold">480p (SD)</div>
                        <div className="text-xs text-muted-foreground">Mobile friendly, smaller file</div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="360p" className="cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors duration-200 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">💾</span>
                      <div>
                        <div className="font-semibold">360p (Low)</div>
                        <div className="text-xs text-muted-foreground">Fast download, smallest file</div>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="audio" className="cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors duration-200 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">🎵</span>
                      <div>
                        <div className="font-semibold">Audio Only</div>
                        <div className="text-xs text-muted-foreground">Music extraction, audio file</div>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-destructive text-sm" data-testid="text-error">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            {status === "downloading" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Downloading...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} data-testid="progress-download" />
              </div>
            )}

            {status === "success" && (
              <div className="flex items-center gap-2 text-green-600 text-sm" data-testid="text-success">
                <CheckCircle className="h-4 w-4" />
                Download completed successfully!
              </div>
            )}

            <div className="flex gap-2">
              {status === "idle" || status === "error" ? (
                <Button 
                  onClick={handleDownload} 
                  className="flex-1 animate-gradient text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  data-testid="button-download"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Video
                </Button>
              ) : status === "processing" ? (
                <Button disabled className="flex-1" data-testid="button-processing">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </Button>
              ) : status === "downloading" ? (
                <Button disabled className="flex-1" data-testid="button-downloading">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Downloading...
                </Button>
              ) : (
                <Button onClick={resetDownload} className="flex-1 animate-gradient text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300" data-testid="button-download-another">
                  Download Another Video
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}