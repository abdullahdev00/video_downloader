import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SiYoutube, SiTiktok, SiInstagram, SiX, SiFacebook, SiVimeo } from "react-icons/si"

const platforms = [
  {
    name: "YouTube",
    icon: SiYoutube,
    color: "text-red-500",
    description: "HD videos, playlists, shorts"
  },
  {
    name: "TikTok",
    icon: SiTiktok,
    color: "text-black dark:text-white",
    description: "Videos without watermark"
  },
  {
    name: "Instagram",
    icon: SiInstagram,
    color: "text-pink-500",
    description: "Reels, IGTV, stories"
  },
  {
    name: "Twitter/X",
    icon: SiX,
    color: "text-blue-500",
    description: "Videos and GIFs"
  },
  {
    name: "Facebook",
    icon: SiFacebook,
    color: "text-blue-600",
    description: "Public videos"
  },
  {
    name: "Vimeo",
    icon: SiVimeo,
    color: "text-blue-400",
    description: "High quality videos"
  }
]

export function SupportedPlatforms() {
  return (
    <section id="supported" className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="animate-slide-up">
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
              Supported Platforms
            </h2>
          </div>
          <div className="animate-slide-up animate-delay-200">
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              🌟 Download videos from all major social media platforms and video hosting sites. 
              🔄 More platforms are being added regularly.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {platforms.map((platform, index) => (
            <Card 
              key={platform.name} 
              className={`hover-elevate hover:shadow-2xl transition-all duration-500 hover:scale-105 backdrop-blur-sm bg-card/80 animate-slide-up`}
              style={{ animationDelay: `${index * 0.1}s` }}
              data-testid={`card-platform-${platform.name.toLowerCase()}`}
            >
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-4">
                  <div className="animate-float" style={{ animationDelay: `${index * 0.2}s` }}>
                    <platform.icon className={`h-8 w-8 ${platform.color}`} />
                  </div>
                  <span className="text-xl font-semibold">{platform.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {platform.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}