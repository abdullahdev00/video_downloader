import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Download, Loader2, ExternalLink, Play, Clock, User } from "lucide-react"

type DownloadStatus = "idle" | "info-loading" | "info-ready" | "processing" | "downloading" | "completed" | "error"

interface VideoInfo {
  title: string
  duration: number
  thumbnail: string
  formats: VideoFormat[]
}

interface VideoFormat {
  quality: string
  format_id: string
  ext: string
  filesize?: number
}

export function VideoDownloader() {
  const [url, setUrl] = useState("")
  const [quality, setQuality] = useState("720p")
  const [status, setStatus] = useState<DownloadStatus>("idle")
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState("")
  const [downloadId, setDownloadId] = useState<string | null>(null)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [filename, setFilename] = useState<string | null>(null)
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null)
  const [availableQualities, setAvailableQualities] = useState<string[]>(["1080p", "720p", "480p", "360p", "144p", "audio"])

  const handleDownload = async () => {
    if (!url.trim()) {
      setError("Please enter a valid video URL")
      return
    }

    setStatus("processing")
    setError("")
    setProgress(0)
    setDownloadId(null)
    setDownloadUrl(null)
    setFilename(null)

    try {
      // Start download
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url, quality }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to start download')
      }

      const data = await response.json()
      setDownloadId(data.id)
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : 'Failed to start download')
    }
  }

  const resetDownload = () => {
    setStatus("idle")
    setProgress(0)
    setError("")
    setUrl("")
    setDownloadId(null)
    setDownloadUrl(null)
    setFilename(null)
    setVideoInfo(null)
    setAvailableQualities(["1080p", "720p", "480p", "360p", "144p", "audio"])
    setQuality("720p")
  }

  // Fetch video info
  const fetchVideoInfo = async (videoUrl: string) => {
    if (!videoUrl.trim()) {
      setVideoInfo(null)
      setAvailableQualities(["1080p", "720p", "480p", "360p", "144p", "audio"])
      return
    }

    try {
      const response = await fetch('/api/video-info', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: videoUrl }),
      })

      if (response.ok) {
        const info = await response.json()
        setVideoInfo(info)
        
        // Extract available qualities from formats
        if (info.formats && info.formats.length > 0) {
          const qualitySet = new Set(info.formats.map((f: VideoFormat) => f.quality))
          const qualities = Array.from(qualitySet).filter((q): q is string => typeof q === 'string' && q !== 'unknown')
          
          // Add standard fallback qualities
          const allQualitySet = new Set([...qualities, "1080p", "720p", "480p", "360p", "144p", "audio"])
          const allQualities = Array.from(allQualitySet)
          setAvailableQualities(allQualities)
          
          // Set default to 720p if available, otherwise first available quality
          if (allQualities.includes("720p")) {
            setQuality("720p")
          } else if (allQualities.length > 0) {
            setQuality(allQualities[0])
          }
        }
      } else {
        // Throw error for failed info fetch
        throw new Error('Video information not available for this URL')
      }
    } catch (err) {
      // Re-throw error to be handled by caller
      throw new Error(err instanceof Error ? err.message : 'Failed to get video information')
    }
  }

  // Handle getting video information
  const handleGetInfo = async () => {
    if (!url.trim()) {
      setError("Please enter a valid video URL")
      return
    }

    setStatus("info-loading")
    setError("")
    setVideoInfo(null)
    
    try {
      await fetchVideoInfo(url)
      setStatus("info-ready")
    } catch (err) {
      setStatus("error")
      setError(err instanceof Error ? err.message : 'Failed to get video information')
    }
  }

  // Format duration helper
  const formatDuration = (seconds: number) => {
    if (!seconds) return "Unknown"
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  // Get quality display text
  const getQualityDisplayText = (quality: string) => {
    const displayMap: Record<string, { title: string; subtitle: string }> = {
      '1080p': { title: '1080p (Full HD)', subtitle: 'Best quality, larger file' },
      '720p': { title: '720p (HD)', subtitle: 'Good quality, balanced size' },
      '480p': { title: '480p (SD)', subtitle: 'Mobile friendly, smaller file' },
      '360p': { title: '360p (Low)', subtitle: 'Fast download, smallest file' },
      '144p': { title: '144p (Very Low)', subtitle: 'Very fast download, tiny file' },
      'audio': { title: 'Audio Only', subtitle: 'Music extraction, audio file' },
    }
    
    return displayMap[quality] || { title: quality, subtitle: 'Video format' }
  }

  // Poll download status
  useEffect(() => {
    if (!downloadId) return

    const pollStatus = async () => {
      try {
        const response = await fetch(`/api/download/${downloadId}`)
        if (!response.ok) return

        const download = await response.json()
        setStatus(download.status)

        if (download.status === 'downloading') {
          // Simulate progress for downloading status
          setProgress(prev => Math.min(prev + 5, 90))
        } else if (download.status === 'completed') {
          setProgress(100)
          setDownloadUrl(`/api/download/${downloadId}/file`)
          setFilename(download.filename)
        } else if (download.status === 'error') {
          setError(download.error || 'Download failed')
        }
      } catch (err) {
        console.error('Failed to poll status:', err)
      }
    }

    const interval = setInterval(pollStatus, 1000)
    pollStatus() // Initial poll

    return () => clearInterval(interval)
  }, [downloadId])

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <Card className="backdrop-blur-sm bg-card/80 border-2 animate-pulse-glow hover:shadow-2xl transition-all duration-500">
        <CardContent className="p-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="video-url" className="text-sm font-semibold text-foreground">
                Video URL
              </label>
              <div className="relative">
                <Input
                  id="video-url"
                  type="url"
                  placeholder="Paste your video URL here (YouTube, TikTok, Instagram, etc.)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={status === "info-loading" || status === "processing" || status === "downloading"}
                  className="h-12 border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 focus:border-purple-400 dark:focus:border-purple-600 transition-all duration-300 focus:shadow-lg text-base"
                  data-testid="input-video-url"
                />
              </div>
            </div>

            {/* Video Info Preview - Thumbnail on right, title and info next to it */}
            {videoInfo && (
              <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/30 dark:to-blue-900/30 border border-green-200 dark:border-green-800" data-testid="card-video-info">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground mb-2" data-testid="text-video-title">
                        {videoInfo.title}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {videoInfo.duration > 0 && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span data-testid="text-video-duration">{formatDuration(videoInfo.duration)}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3 text-green-600" />
                          <span className="text-green-600">Ready to download</span>
                        </div>
                      </div>
                    </div>
                    {videoInfo.thumbnail && (
                      <div className="flex-shrink-0">
                        <img 
                          src={videoInfo.thumbnail} 
                          alt="Video thumbnail"
                          className="w-24 h-16 sm:w-32 sm:h-20 object-cover rounded-lg border border-green-200 dark:border-green-700"
                          data-testid="img-video-thumbnail"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-2">
              <label htmlFor="quality" className="text-sm font-semibold text-foreground">
                Quality Selection
              </label>
              <Select value={quality} onValueChange={setQuality} disabled={status === "info-loading" || status === "processing" || status === "downloading" || status === "idle"}>
                <SelectTrigger 
                  className="h-12 border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 hover:border-purple-400 dark:hover:border-purple-600 transition-all duration-300 hover:shadow-lg animate-pulse-glow"
                  data-testid="select-quality"
                >
                  <SelectValue placeholder="Choose video quality" />
                </SelectTrigger>
                <SelectContent className="border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-white to-purple-50 dark:from-gray-900 dark:to-purple-900/20 backdrop-blur-sm">
                  {availableQualities.map((qualityOption) => {
                    const { title, subtitle } = getQualityDisplayText(qualityOption)
                    return (
                      <SelectItem 
                        key={qualityOption} 
                        value={qualityOption} 
                        className="cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors duration-200 py-3"
                      >
                        <div>
                          <div className="font-semibold">{title}</div>
                          <div className="text-xs text-muted-foreground">{subtitle}</div>
                        </div>
                      </SelectItem>
                    )
                  })}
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

            {status === "completed" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-green-600 text-sm" data-testid="text-success">
                  <CheckCircle className="h-4 w-4" />
                  Download completed successfully!
                </div>
                {downloadUrl && filename && (
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <span className="text-sm font-medium text-green-800 dark:text-green-200 truncate mr-2">
                      {filename}
                    </span>
                    <a
                      href={downloadUrl}
                      download
                      className="flex items-center gap-1 px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded-md transition-colors"
                      data-testid="link-download-file"
                    >
                      <Download className="h-3 w-3" />
                      Download
                    </a>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2">
              {/* Show Get Information button when URL is entered and status is idle */}
              {(status === "idle" && url.trim()) ? (
                <Button 
                  onClick={handleGetInfo} 
                  className="flex-1 animate-gradient text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  data-testid="button-get-info"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Get Information
                </Button>
              ) : status === "info-loading" ? (
                <Button disabled className="flex-1" data-testid="button-info-loading">
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Getting Information...
                </Button>
              ) : status === "info-ready" ? (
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
              ) : status === "completed" ? (
                <Button onClick={resetDownload} className="flex-1 animate-gradient text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300" data-testid="button-download-another">
                  Download Another Video
                </Button>
              ) : status === "error" ? (
                <Button onClick={resetDownload} className="flex-1 animate-gradient text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300" data-testid="button-try-again">
                  Try Again
                </Button>
              ) : (
                <Button disabled className="flex-1 opacity-50" data-testid="button-disabled">
                  Enter Video URL
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}