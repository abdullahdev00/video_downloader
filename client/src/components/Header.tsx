import { Download } from "lucide-react"
import { ThemeToggle } from "./ThemeToggle"
import { SmoothScrollLink } from "./SmoothScroll"

export function Header() {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="animate-float">
            <Download className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Video Downloader
          </h1>
        </div>
        <nav className="flex items-center gap-6">
          <SmoothScrollLink
            href="#how-it-works"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105"
            data-testid="link-how-it-works"
          >
            How it works
          </SmoothScrollLink>
          <SmoothScrollLink
            href="#supported"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-105"
            data-testid="link-supported"
          >
            Supported sites
          </SmoothScrollLink>
          <div className="animate-float animate-delay-100">
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  )
}