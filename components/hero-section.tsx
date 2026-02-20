"use client"

import { useEffect, useState } from "react"
import { Camera, Cpu, Shield, Clock } from "lucide-react"

const stats = [
  { icon: Camera, label: "Face Detection", value: "< 30ms", desc: "Per frame" },
  { icon: Cpu, label: "Encoding Speed", value: "128-D", desc: "Vector size" },
  { icon: Shield, label: "Accuracy", value: "99.38%", desc: "LFW benchmark" },
  { icon: Clock, label: "Attendance Log", value: "Real-time", desc: "CSV output" },
]

export function HeroSection() {
  const [visible, setVisible] = useState(false)
  useEffect(() => setVisible(true), [])

  return (
    <section id="overview" className="relative overflow-hidden py-24 px-6 lg:py-32">
      {/* Grid background */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#1e1e22_1px,transparent_1px),linear-gradient(to_bottom,#1e1e22_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_70%)]" />

      <div className="relative mx-auto max-w-6xl">
        <div
          className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-sm text-muted-foreground">
            <span className="inline-block h-2 w-2 rounded-full bg-primary animate-pulse" />
            System Design Document
          </div>

          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Face Recognition
            <br />
            <span className="text-primary">Smart Attendance</span> System
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            A comprehensive design for a real-time face recognition attendance system built with
            Python, OpenCV, and the face_recognition library. Processes live video, detects and
            recognizes multiple faces simultaneously, and logs attendance automatically to CSV.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {["Python 3.8+", "OpenCV", "face_recognition", "dlib", "NumPy", "CSV"].map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-border bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div
          className={`mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 transition-all duration-700 delay-200 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="group relative rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30 hover:bg-accent/50"
            >
              <stat.icon className="mb-3 h-5 w-5 text-primary" />
              <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
              <p className="mt-0.5 text-sm font-medium">{stat.label}</p>
              <p className="text-xs text-muted-foreground">{stat.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
