import { Download } from "lucide-react"
import { ThemeToggle } from "./ThemeToggle"

export function Header() {
  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Download className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold text-foreground">
            Video Downloader
          </h1>
        </div>
        <nav className="flex items-center gap-4">
          <a
            href="#how-it-works"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-how-it-works"
          >
            How it works
          </a>
          <a
            href="#supported"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-supported"
          >
            Supported sites
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}