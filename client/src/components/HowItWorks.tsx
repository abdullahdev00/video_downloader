import { Card, CardContent } from "@/components/ui/card"
import { Link, Download, Play } from "lucide-react"

const steps = [
  {
    icon: Link,
    title: "1. Paste URL",
    description: "📋 Copy and paste the video URL from any supported platform"
  },
  {
    icon: Play,
    title: "2. Select Quality",
    description: "🎬 Choose your preferred video quality or audio-only option"
  },
  {
    icon: Download,
    title: "3. Download",
    description: "💾 Click download and save the video to your device"
  }
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-gradient-to-br from-muted/20 via-muted/30 to-muted/20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 animate-gradient"></div>
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="animate-slide-up">
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
              How It Works
            </h2>
          </div>
          <div className="animate-slide-up animate-delay-200">
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              ⚡ Download videos in just three simple steps. 🎯 No registration required, 
              💯 completely free to use.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {steps.map((step, index) => (
            <div 
              key={step.title} 
              className={`text-center animate-bounce-in`}
              style={{ animationDelay: `${index * 0.2}s` }}
              data-testid={`step-${index + 1}`}
            >
              <Card className="hover-elevate hover:shadow-2xl transition-all duration-500 hover:scale-105 backdrop-blur-sm bg-card/80">
                <CardContent className="p-10">
                  <div className="inline-flex items-center justify-center w-20 h-20 animate-gradient rounded-full text-white mb-6 animate-float" style={{ animationDelay: `${index * 0.3}s` }}>
                    <step.icon className="h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-4">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}