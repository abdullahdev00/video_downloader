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
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Supported Platforms
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Download videos from all major social media platforms and video hosting sites. 
            More platforms are being added regularly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {platforms.map((platform) => (
            <Card key={platform.name} className="hover-elevate" data-testid={`card-platform-${platform.name.toLowerCase()}`}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3">
                  <platform.icon className={`h-6 w-6 ${platform.color}`} />
                  <span className="text-lg">{platform.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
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