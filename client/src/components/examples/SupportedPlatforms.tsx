import { SupportedPlatforms } from '../SupportedPlatforms'
import { ThemeProvider } from '../ThemeProvider'

export default function SupportedPlatformsExample() {
  return (
    <ThemeProvider>
      <div className="bg-background min-h-screen">
        <SupportedPlatforms />
      </div>
    </ThemeProvider>
  )
}