import { Card, CardContent } from "@/components/ui/card"
import { Link, Download, Play } from "lucide-react"

const steps = [
  {
    icon: Link,
    title: "Paste URL",
    description: "Copy and paste the video URL from any supported platform"
  },
  {
    icon: Play,
    title: "Select Quality",
    description: "Choose your preferred video quality or audio-only option"
  },
  {
    icon: Download,
    title: "Download",
    description: "Click download and save the video to your device"
  }
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Download videos in just three simple steps. No registration required, 
            completely free to use.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={step.title} className="text-center" data-testid={`step-${index + 1}`}>
              <Card className="hover-elevate">
                <CardContent className="p-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full text-primary-foreground mb-4">
                    <step.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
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