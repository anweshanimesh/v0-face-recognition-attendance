"use client"

import { useState } from "react"
import {
  Database,
  ImageIcon,
  ScanFace,
  Brain,
  UserCheck,
  FileSpreadsheet,
  ArrowRight,
} from "lucide-react"

const stages = [
  {
    id: "collect",
    icon: Database,
    title: "1. Data Collection",
    short: "Capture & store student face images",
    detail:
      "Multiple images per student are captured using a webcam or sourced from uploaded photographs. Images are organized in a directory structure: dataset/{student_name}/img_01.jpg. A minimum of 10-15 images per person ensures robust encoding.",
  },
  {
    id: "preprocess",
    icon: ImageIcon,
    title: "2. Preprocessing",
    short: "Normalize, denoise & enhance images",
    detail:
      "Raw images are converted to RGB, resized to a consistent 150x150 resolution, and normalized to a 0-1 pixel range. Gaussian blur (kernel 5x5) is applied for noise reduction, followed by histogram equalization (CLAHE) for contrast enhancement under varying lighting conditions.",
  },
  {
    id: "encode",
    icon: ScanFace,
    title: "3. Face Encoding",
    short: "Generate 128-D facial feature vectors",
    detail:
      "The face_recognition library uses a deep residual network (ResNet) to map each face to a 128-dimensional embedding vector. These encodings are stored alongside student names using pickle serialization for fast loading at runtime.",
  },
  {
    id: "detect",
    icon: Brain,
    title: "4. Real-Time Detection",
    short: "Locate faces in live video frames",
    detail:
      "Each video frame is resized to 1/4 resolution for speed, then converted to RGB. The HOG-based face detector (or optionally CNN) locates face bounding boxes. Multiple faces are detected simultaneously with coordinates returned for each.",
  },
  {
    id: "recognize",
    icon: UserCheck,
    title: "5. Face Recognition",
    short: "Match detected faces to known encodings",
    detail:
      "Detected face encodings are compared against the stored encodings using Euclidean distance. A tolerance threshold of 0.45 is applied. The best match is determined via majority voting across encoding comparisons, with a confidence score computed.",
  },
  {
    id: "log",
    icon: FileSpreadsheet,
    title: "6. Attendance Logging",
    short: "Record name, date & time to CSV",
    detail:
      "Upon successful recognition, the student's name, current date, and timestamp are logged to a daily CSV file (attendance_YYYY-MM-DD.csv). A set-based deduplication mechanism ensures each student is logged only once per session.",
  },
]

export function ArchitectureSection() {
  const [active, setActive] = useState<string>("collect")
  const activeStage = stages.find((s) => s.id === active)!

  return (
    <section id="architecture" className="py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          SYSTEM ARCHITECTURE
        </div>
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          Six-Stage Processing Pipeline
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground leading-relaxed">
          Click any stage to explore how data flows through the system from raw
          camera input to structured attendance records.
        </p>

        {/* Pipeline flow */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {stages.map((stage, i) => (
            <div key={stage.id} className="flex items-center gap-2">
              <button
                onClick={() => setActive(stage.id)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                  active === stage.id
                    ? "border-primary/50 bg-accent text-accent-foreground shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                    : "border-border bg-card text-muted-foreground hover:border-primary/20 hover:text-foreground"
                }`}
              >
                <stage.icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{stage.title.split(". ")[1]}</span>
                <span className="sm:hidden">{i + 1}</span>
              </button>
              {i < stages.length - 1 && (
                <ArrowRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
              )}
            </div>
          ))}
        </div>

        {/* Detail card */}
        <div className="mt-8 rounded-xl border border-border bg-card p-6 lg:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent">
              <activeStage.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">{activeStage.title}</h3>
              <p className="mt-0.5 text-sm text-primary">{activeStage.short}</p>
              <p className="mt-3 leading-relaxed text-muted-foreground">{activeStage.detail}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
