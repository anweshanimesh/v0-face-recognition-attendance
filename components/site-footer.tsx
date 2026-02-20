import { Scan } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-10 px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Scan className="h-4 w-4 text-primary" />
          <span>FaceAttend System Design</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Built with Python, OpenCV, face_recognition, dlib, and NumPy
        </p>
      </div>
    </footer>
  )
}
