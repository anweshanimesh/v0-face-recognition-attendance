"use client"

import { useState } from "react"
import { Copy, Check } from "lucide-react"

const codeFiles: { name: string; lang: string; code: string }[] = [
  {
    name: "main.py",
    lang: "python",
    code: `"""
FaceAttend - Smart Attendance System
Main orchestrator: initializes modules and runs the recognition loop.
"""
import cv2
import numpy as np
from datetime import datetime
from encoder import load_encodings
from detector import init_camera, detect_faces, draw_annotations
from recognizer import recognize_face
from attendance_logger import AttendanceLogger
from preprocessor import preprocess_frame

def main():
    # --- System Initialization ---
    print("[INFO] Loading face encodings...")
    known_data = load_encodings("encodings.pkl")
    print(f"[INFO] Loaded {len(known_data['names'])} encodings")

    logger = AttendanceLogger()
    cap = init_camera(source=0)

    print("[INFO] Starting video stream... Press 'q' to quit.")

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        # Preprocess & detect
        small_frame = cv2.resize(frame, (0, 0), fx=0.25, fy=0.25)
        rgb_small = preprocess_frame(small_frame)
        face_locations, face_encodings = detect_faces(rgb_small)

        # Recognize each face
        names = []
        for encoding in face_encodings:
            name, confidence = recognize_face(
                encoding, known_data, tolerance=0.45
            )
            names.append(name)

            # Log attendance for recognized students
            if name != "Unknown":
                logger.mark_attendance(name)

        # Draw annotations on full-size frame
        draw_annotations(frame, face_locations, names)

        cv2.imshow("FaceAttend - Smart Attendance", frame)
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

    cap.release()
    cv2.destroyAllWindows()
    print(f"[INFO] Session ended. {logger.count} students marked.")

if __name__ == "__main__":
    main()`,
  },
  {
    name: "encoder.py",
    lang: "python",
    code: `"""
Face Encoder Module
Generates and manages 128-D facial encodings.
"""
import os
import pickle
import face_recognition
from preprocessor import normalize_image, reduce_noise

def encode_faces(dataset_path: str) -> dict:
    """Generate encodings for all faces in the dataset."""
    known_encodings = []
    known_names = []

    for person_name in os.listdir(dataset_path):
        person_dir = os.path.join(dataset_path, person_name)
        if not os.path.isdir(person_dir):
            continue

        print(f"[ENCODING] Processing {person_name}...")

        for img_file in os.listdir(person_dir):
            img_path = os.path.join(person_dir, img_file)
            image = face_recognition.load_image_file(img_path)

            # Preprocess
            image = normalize_image(image)
            image = reduce_noise(image)

            # Detect and encode
            locations = face_recognition.face_locations(image, model="hog")
            if len(locations) != 1:
                print(f"  [SKIP] {img_file}: found {len(locations)} faces")
                continue

            encoding = face_recognition.face_encodings(
                image, known_face_locations=locations
            )[0]
            known_encodings.append(encoding)
            known_names.append(person_name)

    return {"encodings": known_encodings, "names": known_names}

def save_encodings(data: dict, path: str = "encodings.pkl"):
    """Serialize encodings to disk."""
    with open(path, "wb") as f:
        pickle.dump(data, f, protocol=pickle.HIGHEST_PROTOCOL)
    print(f"[INFO] Saved {len(data['encodings'])} encodings to {path}")

def load_encodings(path: str = "encodings.pkl") -> dict:
    """Load serialized encodings from disk."""
    if not os.path.exists(path):
        raise FileNotFoundError(f"Encodings file not found: {path}")
    with open(path, "rb") as f:
        return pickle.load(f)`,
  },
  {
    name: "recognizer.py",
    lang: "python",
    code: `"""
Face Recognizer Module
Matches unknown faces against known encodings using Euclidean distance.
"""
import numpy as np
import face_recognition
from collections import Counter

def recognize_face(
    unknown_encoding: np.ndarray,
    known_data: dict,
    tolerance: float = 0.45,
) -> tuple[str, float]:
    """
    Compare an unknown face encoding against all known encodings.
    Returns (name, confidence) tuple.
    """
    if len(known_data["encodings"]) == 0:
        return ("Unknown", 0.0)

    # Compute distances to all known faces
    distances = face_recognition.face_distance(
        known_data["encodings"], unknown_encoding
    )

    # Boolean match array
    matches = [d <= tolerance for d in distances]

    if not any(matches):
        return ("Unknown", 0.0)

    # Majority voting: count matches per person
    matched_names = [
        known_data["names"][i]
        for i, match in enumerate(matches)
        if match
    ]
    name_counts = Counter(matched_names)
    best_name = name_counts.most_common(1)[0][0]

    # Confidence: based on best (lowest) distance
    best_indices = [
        i for i, n in enumerate(known_data["names"]) if n == best_name
    ]
    best_distance = min(distances[i] for i in best_indices)
    confidence = max(0.0, (1.0 - best_distance / tolerance))

    return (best_name, round(confidence, 3))

def compute_confidence(distance: float, tolerance: float = 0.45) -> float:
    """Convert face distance to a 0-1 confidence score."""
    if distance > tolerance:
        return 0.0
    return round((1.0 - distance / tolerance), 3)`,
  },
  {
    name: "preprocessor.py",
    lang: "python",
    code: `"""
Preprocessor Module
Normalizes, denoises, and enhances face images for consistent encoding.
"""
import cv2
import numpy as np

def normalize_image(image: np.ndarray, size: tuple = (150, 150)) -> np.ndarray:
    """
    Convert to RGB, resize, and normalize pixel values.
    """
    if len(image.shape) == 3 and image.shape[2] == 3:
        # Check if BGR (OpenCV default) and convert
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    image = cv2.resize(image, size, interpolation=cv2.INTER_AREA)
    return image

def reduce_noise(
    image: np.ndarray, kernel_size: int = 5, sigma: float = 1.0
) -> np.ndarray:
    """
    Apply Gaussian blur for noise reduction.
    Preserves facial features while removing high-frequency noise.
    """
    return cv2.GaussianBlur(
        image, (kernel_size, kernel_size), sigma
    )

def enhance_contrast(image: np.ndarray) -> np.ndarray:
    """
    Apply CLAHE for adaptive histogram equalization.
    Handles varying lighting conditions.
    """
    lab = cv2.cvtColor(image, cv2.COLOR_RGB2LAB)
    l_channel, a, b = cv2.split(lab)

    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    enhanced_l = clahe.apply(l_channel)

    lab = cv2.merge([enhanced_l, a, b])
    return cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)

def preprocess_frame(frame: np.ndarray) -> np.ndarray:
    """
    Full preprocessing pipeline for a single video frame.
    Used during live recognition.
    """
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    denoised = reduce_noise(rgb)
    enhanced = enhance_contrast(denoised)
    return enhanced`,
  },
  {
    name: "attendance_logger.py",
    lang: "python",
    code: `"""
Attendance Logger Module
Records attendance to daily CSV files with deduplication.
"""
import csv
import os
from datetime import datetime

class AttendanceLogger:
    """Handles attendance recording with per-session deduplication."""

    def __init__(self, output_dir: str = "attendance"):
        self.output_dir = output_dir
        os.makedirs(output_dir, exist_ok=True)
        self._marked: set[str] = set()  # Session dedup
        self.count = 0

    @property
    def _today_file(self) -> str:
        date_str = datetime.now().strftime("%Y-%m-%d")
        return os.path.join(self.output_dir, f"attendance_{date_str}.csv")

    def _ensure_csv(self):
        """Create CSV with headers if it doesn't exist."""
        filepath = self._today_file
        if not os.path.exists(filepath):
            with open(filepath, "w", newline="") as f:
                writer = csv.writer(f)
                writer.writerow(["Name", "Date", "Time"])

    def mark_attendance(self, name: str) -> bool:
        """
        Log a student's attendance. Returns True if newly marked,
        False if already recorded this session.
        """
        if name in self._marked:
            return False  # Already logged today

        self._ensure_csv()

        now = datetime.now()
        date_str = now.strftime("%Y-%m-%d")
        time_str = now.strftime("%H:%M:%S")

        with open(self._today_file, "a", newline="") as f:
            writer = csv.writer(f)
            writer.writerow([name, date_str, time_str])

        self._marked.add(name)
        self.count += 1
        print(f"[ATTENDANCE] Marked: {name} at {time_str}")
        return True

    def get_attendance_report(self, date: str = None) -> list[dict]:
        """Read attendance records for a given date."""
        if date is None:
            date = datetime.now().strftime("%Y-%m-%d")
        filepath = os.path.join(
            self.output_dir, f"attendance_{date}.csv"
        )
        if not os.path.exists(filepath):
            return []
        with open(filepath, "r") as f:
            reader = csv.DictReader(f)
            return list(reader)`,
  },
  {
    name: "detector.py",
    lang: "python",
    code: `"""
Face Detector Module
Handles camera initialization, face detection, and frame annotation.
"""
import cv2
import face_recognition
import numpy as np

def init_camera(source: int = 0) -> cv2.VideoCapture:
    """Initialize video capture with optimized settings."""
    cap = cv2.VideoCapture(source)
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open camera source: {source}")

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)  # Minimize latency
    return cap

def detect_faces(rgb_frame: np.ndarray, model: str = "hog"):
    """
    Detect all faces in an RGB frame.
    Returns (face_locations, face_encodings).
    """
    locations = face_recognition.face_locations(rgb_frame, model=model)
    encodings = face_recognition.face_encodings(
        rgb_frame, known_face_locations=locations
    )
    return locations, encodings

def draw_annotations(
    frame: np.ndarray,
    face_locations: list,
    names: list[str],
    scale: int = 4,
):
    """Draw bounding boxes and name labels on the frame."""
    for (top, right, bottom, left), name in zip(face_locations, names):
        # Scale back to original size
        top *= scale
        right *= scale
        bottom *= scale
        left *= scale

        # Color: green for recognized, red for unknown
        color = (0, 200, 100) if name != "Unknown" else (0, 0, 200)

        # Bounding box
        cv2.rectangle(frame, (left, top), (right, bottom), color, 2)

        # Label background
        cv2.rectangle(
            frame, (left, bottom - 28), (right, bottom), color, cv2.FILLED
        )
        cv2.putText(
            frame, name, (left + 6, bottom - 8),
            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1
        )`,
  },
]

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground hover:bg-secondary"
      aria-label="Copy code"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  )
}

export function CodeSection() {
  const [activeFile, setActiveFile] = useState("main.py")
  const file = codeFiles.find((f) => f.name === activeFile)!

  return (
    <section id="code" className="py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          IMPLEMENTATION
        </div>
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          Complete Source Code
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground leading-relaxed">
          Production-ready Python implementation for each module. Click any file
          tab to view its source.
        </p>

        {/* Code editor */}
        <div className="mt-10 overflow-hidden rounded-xl border border-border bg-[#0c0c0e]">
          {/* File tabs */}
          <div className="flex items-center gap-0 overflow-x-auto border-b border-border bg-secondary/50">
            {codeFiles.map((f) => (
              <button
                key={f.name}
                onClick={() => setActiveFile(f.name)}
                className={`shrink-0 border-b-2 px-4 py-2.5 font-mono text-xs transition-colors ${
                  activeFile === f.name
                    ? "border-primary text-primary bg-card/50"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.name}
              </button>
            ))}
            <div className="ml-auto pr-2">
              <CopyButton text={file.code} />
            </div>
          </div>

          {/* Code content */}
          <div className="overflow-x-auto p-6">
            <pre className="font-mono text-[13px] leading-6 text-[#c9d1d9]">
              <code>{file.code}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  )
}
