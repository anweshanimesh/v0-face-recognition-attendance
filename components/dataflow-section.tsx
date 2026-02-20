"use client"

import { Folder, FileText, FileImage, FileCode, Database } from "lucide-react"

const projectTree = [
  {
    icon: Folder,
    name: "face-attend/",
    indent: 0,
    type: "folder" as const,
  },
  { icon: FileCode, name: "main.py", indent: 1, type: "file" as const },
  { icon: FileCode, name: "encoder.py", indent: 1, type: "file" as const },
  { icon: FileCode, name: "recognizer.py", indent: 1, type: "file" as const },
  {
    icon: FileCode,
    name: "preprocessor.py",
    indent: 1,
    type: "file" as const,
  },
  { icon: FileCode, name: "detector.py", indent: 1, type: "file" as const },
  {
    icon: FileCode,
    name: "attendance_logger.py",
    indent: 1,
    type: "file" as const,
  },
  {
    icon: FileCode,
    name: "data_collector.py",
    indent: 1,
    type: "file" as const,
  },
  {
    icon: Database,
    name: "encodings.pkl",
    indent: 1,
    type: "file" as const,
  },
  {
    icon: FileText,
    name: "requirements.txt",
    indent: 1,
    type: "file" as const,
  },
  { icon: Folder, name: "dataset/", indent: 1, type: "folder" as const },
  {
    icon: Folder,
    name: "alice_johnson/",
    indent: 2,
    type: "folder" as const,
  },
  {
    icon: FileImage,
    name: "img_01.jpg ... img_15.jpg",
    indent: 3,
    type: "file" as const,
  },
  {
    icon: Folder,
    name: "bob_smith/",
    indent: 2,
    type: "folder" as const,
  },
  {
    icon: FileImage,
    name: "img_01.jpg ... img_15.jpg",
    indent: 3,
    type: "file" as const,
  },
  { icon: Folder, name: "attendance/", indent: 1, type: "folder" as const },
  {
    icon: FileText,
    name: "attendance_2026-02-20.csv",
    indent: 2,
    type: "file" as const,
  },
]

const sampleCSV = `Name,Date,Time
Alice Johnson,2026-02-20,09:01:23
Bob Smith,2026-02-20,09:01:45
Carol Davis,2026-02-20,09:02:11
David Wilson,2026-02-20,09:03:07
Emily Chen,2026-02-20,09:03:34`

const dataTransformations = [
  {
    stage: "Input",
    format: "Video Frame",
    shape: "640 x 480 x 3 (BGR uint8)",
    size: "~900 KB",
  },
  {
    stage: "Resized",
    format: "Small Frame",
    shape: "160 x 120 x 3 (RGB uint8)",
    size: "~56 KB",
  },
  {
    stage: "Preprocessed",
    format: "Enhanced Frame",
    shape: "160 x 120 x 3 (RGB uint8)",
    size: "~56 KB",
  },
  {
    stage: "Detection",
    format: "Bounding Boxes",
    shape: "N x 4 (top, right, bottom, left)",
    size: "~32 bytes/face",
  },
  {
    stage: "Encoding",
    format: "Feature Vector",
    shape: "N x 128 (float64)",
    size: "~1 KB/face",
  },
  {
    stage: "Match Result",
    format: "Name + Confidence",
    shape: 'string + float (0-1)',
    size: "~64 bytes/face",
  },
  {
    stage: "Output",
    format: "CSV Row",
    shape: "Name, Date, Time",
    size: "~40 bytes/entry",
  },
]

export function DataflowSection() {
  return (
    <section id="dataflow" className="py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          DATA FLOW
        </div>
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          Data Transformations & Project Structure
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground leading-relaxed">
          How data transforms at each stage, plus the directory layout and
          sample attendance output.
        </p>

        {/* Data transformation table */}
        <div className="mt-10 overflow-hidden rounded-xl border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                    Stage
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                    Format
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                    Shape / Schema
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                    Size
                  </th>
                </tr>
              </thead>
              <tbody>
                {dataTransformations.map((row, i) => (
                  <tr
                    key={row.stage}
                    className={`border-b border-border ${i % 2 === 0 ? "bg-card" : "bg-card/50"}`}
                  >
                    <td className="px-4 py-3 font-medium text-primary font-mono text-xs">
                      {row.stage}
                    </td>
                    <td className="px-4 py-3 text-foreground">{row.format}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {row.shape}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {row.size}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Project Structure + Sample CSV side by side */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Project tree */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border bg-secondary/50 px-4 py-3">
              <h3 className="text-sm font-semibold">Project Structure</h3>
            </div>
            <div className="p-4 font-mono text-sm">
              {projectTree.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 py-0.5"
                  style={{ paddingLeft: `${item.indent * 1.25}rem` }}
                >
                  <item.icon
                    className={`h-4 w-4 shrink-0 ${
                      item.type === "folder"
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                  <span
                    className={
                      item.type === "folder"
                        ? "text-primary font-medium"
                        : "text-muted-foreground"
                    }
                  >
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Sample CSV */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border bg-secondary/50 px-4 py-3">
              <h3 className="text-sm font-semibold">
                Sample Output: attendance_2026-02-20.csv
              </h3>
            </div>
            <div className="p-4">
              <pre className="font-mono text-sm leading-6 text-muted-foreground overflow-x-auto">
                {sampleCSV}
              </pre>
            </div>
            <div className="border-t border-border bg-secondary/30 px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Each student appears exactly once per day. New CSV files are
                created automatically for each session date.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
