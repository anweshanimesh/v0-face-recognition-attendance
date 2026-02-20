"use client"

import { useState, useEffect, useCallback } from "react"
import { Play, RotateCcw } from "lucide-react"

const pipelineSteps = [
  { label: "Frame Captured", duration: 1200, detail: "640x480 BGR from cv2.VideoCapture" },
  { label: "Resize to 25%", duration: 600, detail: "160x120 for faster detection" },
  { label: "BGR to RGB", duration: 400, detail: "Color space conversion for face_recognition" },
  { label: "Noise Reduction", duration: 500, detail: "Gaussian blur (5x5, sigma=1.0)" },
  { label: "Detect Faces", duration: 1000, detail: "HOG detector returns bounding boxes" },
  { label: "Encode Faces", duration: 800, detail: "128-D vector per detected face" },
  { label: "Compare Encodings", duration: 700, detail: "Euclidean distance, tolerance=0.45" },
  { label: "Match Found", duration: 500, detail: "Best match via majority voting" },
  { label: "Log Attendance", duration: 400, detail: "Append to CSV, deduplicate" },
  { label: "Annotate Frame", duration: 300, detail: "Draw box + label on original frame" },
]

export function PipelineSection() {
  const [running, setRunning] = useState(false)
  const [currentStep, setCurrentStep] = useState(-1)
  const [complete, setComplete] = useState(false)

  const run = useCallback(() => {
    setRunning(true)
    setCurrentStep(0)
    setComplete(false)
  }, [])

  const reset = useCallback(() => {
    setRunning(false)
    setCurrentStep(-1)
    setComplete(false)
  }, [])

  useEffect(() => {
    if (!running || currentStep < 0) return
    if (currentStep >= pipelineSteps.length) {
      setComplete(true)
      setRunning(false)
      return
    }
    const timer = setTimeout(() => {
      setCurrentStep((s) => s + 1)
    }, pipelineSteps[currentStep].duration)
    return () => clearTimeout(timer)
  }, [running, currentStep])

  return (
    <section id="pipeline" className="py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          LIVE PIPELINE
        </div>
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          Frame Processing Simulation
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground leading-relaxed">
          Watch how a single video frame is processed through the entire
          pipeline from capture to attendance logging.
        </p>

        <div className="mt-8 flex gap-3">
          <button
            onClick={run}
            disabled={running}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {complete ? "Run Again" : "Run Pipeline"}
          </button>
          {(running || complete) && (
            <button
              onClick={reset}
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          )}
        </div>

        {/* Pipeline visualization */}
        <div className="mt-10 space-y-3">
          {pipelineSteps.map((step, i) => {
            const isActive = currentStep === i && running
            const isDone = currentStep > i || complete
            const isPending = currentStep < i && !complete

            return (
              <div
                key={step.label}
                className={`flex items-center gap-4 rounded-lg border p-4 transition-all duration-300 ${
                  isActive
                    ? "border-primary/50 bg-accent shadow-[0_0_20px_rgba(16,185,129,0.08)]"
                    : isDone
                      ? "border-primary/20 bg-accent/20"
                      : "border-border bg-card"
                }`}
              >
                {/* Step number */}
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
                    isDone
                      ? "bg-primary text-primary-foreground"
                      : isActive
                        ? "bg-primary/20 text-primary ring-2 ring-primary/50"
                        : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {isDone ? (
                    <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5">
                      <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <p
                      className={`text-sm font-semibold ${
                        isDone || isActive ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </p>
                    {isActive && (
                      <span className="inline-block h-2 w-2 rounded-full bg-primary animate-pulse" />
                    )}
                  </div>
                  <p
                    className={`mt-0.5 font-mono text-xs ${
                      isPending ? "text-muted-foreground/50" : "text-muted-foreground"
                    }`}
                  >
                    {step.detail}
                  </p>
                </div>

                {/* Duration */}
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {step.duration < 1000 ? `${step.duration}ms` : `${(step.duration / 1000).toFixed(1)}s`}
                </span>
              </div>
            )
          })}
        </div>

        {complete && (
          <div className="mt-6 rounded-lg border border-primary/30 bg-accent/30 p-4 text-center">
            <p className="text-sm font-semibold text-primary">
              Pipeline complete -- total processing: ~{(pipelineSteps.reduce((a, s) => a + s.duration, 0) / 1000).toFixed(1)}s simulated
              ({`<`}200ms real-time at 1/4 resolution)
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
