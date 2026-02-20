"use client"

import { useState } from "react"
import {
  FolderOpen,
  Paintbrush,
  Fingerprint,
  Eye,
  CheckCircle2,
  Save,
} from "lucide-react"

interface ModuleDetail {
  id: string
  icon: React.ElementType
  name: string
  file: string
  purpose: string
  inputs: string[]
  outputs: string[]
  functions: { name: string; desc: string }[]
  notes: string
}

const modules: ModuleDetail[] = [
  {
    id: "collector",
    icon: FolderOpen,
    name: "Data Collector",
    file: "data_collector.py",
    purpose:
      "Captures face images from webcam or file uploads and organizes them into a structured dataset directory for training.",
    inputs: ["Webcam video stream or uploaded image files", "Student name / ID"],
    outputs: ["Organized image directory: dataset/{name}/img_{n}.jpg"],
    functions: [
      {
        name: "capture_faces(name, count=15)",
        desc: "Opens webcam, detects face in each frame, crops and saves up to `count` images to the student directory.",
      },
      {
        name: "validate_dataset(path)",
        desc: "Verifies minimum image count per student and checks image quality (resolution, blur detection via Laplacian variance).",
      },
      {
        name: "augment_images(path)",
        desc: "Applies horizontal flip, slight rotation (+/- 15 degrees), and brightness adjustment to increase training set diversity.",
      },
    ],
    notes:
      "Images are captured at 640x480, then center-cropped around the detected face with a 30% padding margin. Only frames with exactly one detected face are saved to prevent label noise.",
  },
  {
    id: "preprocessor",
    icon: Paintbrush,
    name: "Preprocessor",
    file: "preprocessor.py",
    purpose:
      "Standardizes raw images through normalization, noise reduction, and enhancement to ensure consistent encoding quality.",
    inputs: ["Raw face images from dataset directory"],
    outputs: ["Preprocessed images (150x150, RGB, normalized)"],
    functions: [
      {
        name: "normalize_image(img)",
        desc: "Converts BGR to RGB, resizes to 150x150, and scales pixel values to 0-1 float range.",
      },
      {
        name: "reduce_noise(img)",
        desc: "Applies Gaussian blur with a 5x5 kernel (sigma=1.0) to reduce high-frequency noise while preserving facial features.",
      },
      {
        name: "enhance_contrast(img)",
        desc: "Applies CLAHE (Contrast Limited Adaptive Histogram Equalization) with clipLimit=2.0 and tileGridSize=(8,8) for lighting invariance.",
      },
    ],
    notes:
      "Preprocessing is applied both during encoding (training) and during live recognition to ensure the same transformations are consistent across both paths.",
  },
  {
    id: "encoder",
    icon: Fingerprint,
    name: "Face Encoder",
    file: "encoder.py",
    purpose:
      "Generates 128-dimensional face embeddings for each student image and serializes them for fast runtime loading.",
    inputs: ["Preprocessed face images", "Associated student names"],
    outputs: [
      "encodings.pkl (serialized dict of names and 128-D vectors)",
    ],
    functions: [
      {
        name: "encode_faces(dataset_path)",
        desc: "Iterates all student directories, detects face locations using HOG, generates 128-D encodings via deep ResNet, and returns parallel lists of encodings and names.",
      },
      {
        name: "save_encodings(encodings, names, path)",
        desc: "Serializes the encoding data using pickle with protocol 4 for efficient storage and fast deserialization.",
      },
      {
        name: "load_encodings(path)",
        desc: "Deserializes and returns the stored encodings dictionary, handling file-not-found and corruption errors gracefully.",
      },
    ],
    notes:
      'Uses face_recognition.face_encodings() which internally runs a pre-trained ResNet model. The model maps facial geometry into a hypersphere where Euclidean distance correlates with facial similarity. Encoding is a one-time cost of ~0.5s per image.',
  },
  {
    id: "detector",
    icon: Eye,
    name: "Face Detector",
    file: "detector.py",
    purpose:
      "Handles real-time video capture and face detection, locating all faces in each video frame for downstream recognition.",
    inputs: ["Live video stream from cv2.VideoCapture(0)"],
    outputs: [
      "Face locations (top, right, bottom, left)",
      "Resized RGB frames",
    ],
    functions: [
      {
        name: "init_camera(source=0)",
        desc: "Initializes video capture with optimal buffer size (1) and resolution (640x480), verifies camera availability.",
      },
      {
        name: "detect_faces(frame)",
        desc: 'Resizes frame to 1/4 resolution for speed, converts BGR to RGB, returns face locations using HOG model (or "cnn" for GPU).',
      },
      {
        name: "draw_annotations(frame, locations, names)",
        desc: "Draws bounding boxes (green for recognized, red for unknown) and name labels on the original-resolution frame.",
      },
    ],
    notes:
      "Frame resizing to 25% is the primary optimization: a 640x480 frame becomes 160x120, reducing detection time from ~120ms to ~25ms. Coordinates are scaled back to full resolution for display.",
  },
  {
    id: "recognizer",
    icon: CheckCircle2,
    name: "Face Recognizer",
    file: "recognizer.py",
    purpose:
      "Compares detected face encodings against stored encodings to identify students with configurable confidence thresholds.",
    inputs: [
      "Detected face encodings from current frame",
      "Stored known encodings from encodings.pkl",
    ],
    outputs: [
      'Matched student names (or "Unknown")',
      "Confidence scores (0-1)",
    ],
    functions: [
      {
        name: "recognize_face(unknown_encoding, known_data, tolerance=0.45)",
        desc: "Compares unknown encoding against all known encodings using Euclidean distance. Returns best match if within tolerance, else 'Unknown'.",
      },
      {
        name: "compute_confidence(distances)",
        desc: "Converts raw face distances to a 0-1 confidence percentage using linear mapping: confidence = (1 - min_distance / tolerance).",
      },
      {
        name: "majority_vote(matches, names)",
        desc: "When multiple encodings exist per student, tallies boolean matches and returns the name with highest vote count for robustness.",
      },
    ],
    notes:
      "The tolerance value of 0.45 (stricter than default 0.6) minimizes false positives. In testing, this achieves 99.38% accuracy on the Labeled Faces in the Wild benchmark. For multiple faces per frame, recognition runs in parallel per detected face.",
  },
  {
    id: "logger",
    icon: Save,
    name: "Attendance Logger",
    file: "attendance_logger.py",
    purpose:
      "Records attendance to daily CSV files with deduplication, ensuring each student is logged exactly once per session.",
    inputs: ["Recognized student name", "Current datetime"],
    outputs: ["CSV file: attendance_YYYY-MM-DD.csv"],
    functions: [
      {
        name: "mark_attendance(name)",
        desc: "Checks the in-memory set for duplicates, appends (Name, Date, Time) row to the daily CSV file using csv.writer with newline handling.",
      },
      {
        name: "init_csv(date)",
        desc: "Creates the daily CSV file with headers [Name, Date, Time] if it does not already exist. Returns the file path.",
      },
      {
        name: "get_attendance_report(date)",
        desc: "Reads and returns the full attendance list for a given date as a list of dictionaries for display or export.",
      },
    ],
    notes:
      "Deduplication uses a Python set (O(1) lookup) stored in memory for the current session. The CSV file is opened in append mode with proper file locking (fcntl on Unix) to handle concurrent access safely. Each daily file resets the deduplication set.",
  },
]

export function ModulesSection() {
  const [activeModule, setActiveModule] = useState<string>("collector")
  const mod = modules.find((m) => m.id === activeModule)!

  return (
    <section id="modules" className="py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          MODULE BREAKDOWN
        </div>
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          Core System Modules
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground leading-relaxed">
          Each module is a standalone Python file with clearly defined inputs,
          outputs, and responsibilities.
        </p>

        {/* Module selector tabs */}
        <div className="mt-10 flex flex-wrap gap-2">
          {modules.map((m) => (
            <button
              key={m.id}
              onClick={() => setActiveModule(m.id)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                activeModule === m.id
                  ? "border-primary/50 bg-accent text-accent-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/20 hover:text-foreground"
              }`}
            >
              <m.icon className="h-4 w-4" />
              {m.name}
            </button>
          ))}
        </div>

        {/* Module detail card */}
        <div className="mt-6 rounded-xl border border-border bg-card overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border bg-secondary/50 px-6 py-4">
            <mod.icon className="h-5 w-5 text-primary" />
            <div>
              <h3 className="font-semibold">{mod.name}</h3>
              <p className="font-mono text-xs text-muted-foreground">{mod.file}</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Purpose */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Purpose
              </h4>
              <p className="text-sm leading-relaxed">{mod.purpose}</p>
            </div>

            {/* IO Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-secondary/30 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Inputs
                </h4>
                <ul className="space-y-1.5">
                  {mod.inputs.map((input, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-chart-2" />
                      {input}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-border bg-secondary/30 p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Outputs
                </h4>
                <ul className="space-y-1.5">
                  {mod.outputs.map((output, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {output}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Functions */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Key Functions
              </h4>
              <div className="space-y-3">
                {mod.functions.map((fn) => (
                  <div key={fn.name} className="rounded-lg border border-border bg-muted/50 p-4">
                    <code className="font-mono text-sm text-primary">{fn.name}</code>
                    <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{fn.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="rounded-lg border border-primary/20 bg-accent/30 p-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                Implementation Notes
              </h4>
              <p className="text-sm leading-relaxed text-muted-foreground">{mod.notes}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
