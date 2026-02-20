"use client"

import {
  Package,
  Zap,
  AlertTriangle,
  Settings,
} from "lucide-react"

const dependencies = [
  { name: "face_recognition", version: "1.3.0+", purpose: "Face detection and 128-D encoding generation" },
  { name: "opencv-python", version: "4.8.0+", purpose: "Video capture, image processing, and frame annotation" },
  { name: "dlib", version: "19.24+", purpose: "Underlying face detector (HOG/CNN) used by face_recognition" },
  { name: "numpy", version: "1.24+", purpose: "Array operations for image data and distance computation" },
  { name: "Pillow", version: "10.0+", purpose: "Image file I/O and format conversion" },
  { name: "pickle", version: "stdlib", purpose: "Serialization of encoding data structures" },
  { name: "csv", version: "stdlib", purpose: "Attendance file read/write operations" },
]

const optimizations = [
  {
    title: "Frame Downscaling",
    desc: "Process at 1/4 resolution (160x120 vs 640x480) for 4x speed boost while maintaining accuracy. Scale coordinates back for display.",
  },
  {
    title: "Skip Frame Processing",
    desc: "Process every 2nd or 3rd frame to reduce CPU load. Display annotations from previous detection on skipped frames.",
  },
  {
    title: "Encoding Pre-computation",
    desc: "All known encodings are loaded once at startup from pickle, avoiding repeated disk I/O during recognition.",
  },
  {
    title: "Set-Based Deduplication",
    desc: "O(1) lookup in a Python set prevents redundant CSV writes, eliminating file scanning for duplicate checks.",
  },
  {
    title: "Buffer Size = 1",
    desc: "Camera buffer set to 1 frame to always process the most recent frame, preventing processing stale buffered frames.",
  },
  {
    title: "HOG over CNN",
    desc: "HOG-based detection is 5-10x faster than CNN on CPU. CNN mode available as opt-in for GPU-equipped systems.",
  },
]

const edgeCases = [
  {
    scenario: "Unknown face detected",
    handling: 'Label as "Unknown", draw red bounding box, do not log to CSV.',
  },
  {
    scenario: "Multiple faces in frame",
    handling: "Each face is independently detected, encoded, matched, and logged in a single pass.",
  },
  {
    scenario: "Same student detected multiple times",
    handling: "In-memory set check prevents duplicate CSV entries per session.",
  },
  {
    scenario: "Poor lighting conditions",
    handling: "CLAHE preprocessing adapts contrast locally, histogram equalization normalizes brightness.",
  },
  {
    scenario: "Camera unavailable",
    handling: "RuntimeError raised at init_camera() with clear error message. Graceful shutdown.",
  },
  {
    scenario: "Corrupt encodings file",
    handling: "pickle.load wrapped in try/except. Falls back to re-encoding from dataset if corrupted.",
  },
  {
    scenario: "Empty dataset directory",
    handling: "Validation check at startup reports per-student image counts, warns if below threshold.",
  },
  {
    scenario: "Concurrent file access",
    handling: "CSV append uses file locking (fcntl) on Unix systems to prevent write corruption.",
  },
]

export function RequirementsSection() {
  return (
    <section id="requirements" className="py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          SPECIFICATIONS
        </div>
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          Dependencies, Optimizations & Edge Cases
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground leading-relaxed">
          Everything needed to implement, optimize, and harden the system for
          production use.
        </p>

        {/* Dependencies table */}
        <div className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <Package className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Python Dependencies</h3>
          </div>
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                      Package
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                      Version
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                      Purpose
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dependencies.map((dep, i) => (
                    <tr
                      key={dep.name}
                      className={`border-b border-border ${i % 2 === 0 ? "bg-card" : "bg-card/50"}`}
                    >
                      <td className="px-4 py-3 font-mono text-xs font-medium text-primary">
                        {dep.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {dep.version}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {dep.purpose}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Optimizations */}
        <div className="mt-12">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Performance Optimizations</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {optimizations.map((opt) => (
              <div
                key={opt.title}
                className="rounded-xl border border-border bg-card p-5 hover:border-primary/20 transition-colors"
              >
                <Settings className="h-4 w-4 text-primary mb-2" />
                <h4 className="text-sm font-semibold">{opt.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {opt.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Edge cases */}
        <div className="mt-12">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Edge Case Handling</h3>
          </div>
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground w-1/3">
                      Scenario
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                      Handling
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {edgeCases.map((ec, i) => (
                    <tr
                      key={ec.scenario}
                      className={`border-b border-border ${i % 2 === 0 ? "bg-card" : "bg-card/50"}`}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        {ec.scenario}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {ec.handling}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
