import { Header } from "@/components/Header"
import { VideoDownloader } from "@/components/VideoDownloader"
import { HowItWorks } from "@/components/HowItWorks"
import { SupportedPlatforms } from "@/components/SupportedPlatforms"
import { Footer } from "@/components/Footer"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main>
        {/* Hero Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              Download Videos from Any Platform
            </h1>
            <p className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto">
              Free online video downloader supporting YouTube, TikTok, Instagram, Twitter, and many more platforms. 
              Download in multiple quality options with no registration required.
            </p>
            
            <VideoDownloader />
          </div>
        </section>

        <HowItWorks />
        <SupportedPlatforms />
      </main>

      <Footer />
    </div>
  )
}