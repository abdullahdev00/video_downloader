import { Header } from "@/components/Header"
import { VideoDownloader } from "@/components/VideoDownloader"
import { HowItWorks } from "@/components/HowItWorks"
import { SupportedPlatforms } from "@/components/SupportedPlatforms"
import { Footer } from "@/components/Footer"

export default function Home() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background gradient animation */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 animate-gradient"></div>
      </div>
      
      <Header />
      
      <main className="relative z-10">
        {/* Hero Section */}
        <section className="py-20 px-4 relative">
          <div className="container mx-auto text-center">
            <div className="animate-slide-up">
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-6 animate-float">
                Download Videos
              </h1>
              <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
                من أي منصة
              </h2>
            </div>
            
            <div className="animate-slide-up animate-delay-200">
              <p className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed">
                🚀 Free online video downloader supporting YouTube, TikTok, Instagram, Twitter, and many more platforms. 
                ⚡ Download in multiple quality options with no registration required.
              </p>
            </div>
            
            <div className="animate-bounce-in animate-delay-300">
              <VideoDownloader />
            </div>
          </div>
        </section>

        <HowItWorks />
        <SupportedPlatforms />
      </main>

      <Footer />
    </div>
  )
}