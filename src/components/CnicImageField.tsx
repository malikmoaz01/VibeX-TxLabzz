"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Check, ImageUp, ScanLine, Trash2, X } from "lucide-react";

const MAX_INPUT_BYTES = 20 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

interface CnicImageFieldProps {
  side: "front" | "back";
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string;
}

async function convertToJpeg(file: File, side: "front" | "back") {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser could not prepare the image.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("The image could not be converted to JPEG."))),
      "image/jpeg",
      0.9,
    );
  });
  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new Error("The image is still larger than 5MB. Choose a smaller image.");
  }
  return new File([blob], `cnic-${side}.jpg`, { type: "image/jpeg" });
}

async function prepareImage(file: File, side: "front" | "back") {
  if (!["image/jpeg", "image/png"].includes(file.type)) {
    throw new Error("Choose a JPG, JPEG, or PNG image.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("The selected image must be 20MB or smaller.");
  }
  return convertToJpeg(file, side);
}

export function CnicImageField({ side, file, onChange, error }: CnicImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    return () => streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  function openFilePicker() {
    inputRef.current?.click();
  }

  async function acceptFile(candidate: File) {
    setLocalError(null);
    try {
      onChange(await prepareImage(candidate, side));
    } catch (cause) {
      setLocalError(cause instanceof Error ? cause.message : "Unable to read this image.");
      onChange(null);
    }
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const candidate = event.target.files?.[0];
    event.target.value = "";
    if (candidate) void acceptFile(candidate);
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }

  async function openCamera() {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera capture is unavailable. Use the file upload option instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" } },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setCameraError("Camera access was blocked or unavailable. Check browser permissions or upload an image instead.");
    }
  }

  async function takePhoto() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError("Wait for the camera preview to start, then try again.");
      return;
    }
    const captureCanvas = document.createElement("canvas");
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;
    const context = captureCanvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);
    const originalBlob = await new Promise<Blob | null>((resolve) => captureCanvas.toBlob(resolve, "image/jpeg", 0.95));
    if (!originalBlob) {
      setCameraError("The photo could not be captured. Try again.");
      return;
    }
    const blob = originalBlob.size <= MAX_UPLOAD_BYTES
      ? originalBlob
      : await new Promise<Blob | null>((resolve) => captureCanvas.toBlob(resolve, "image/jpeg", 0.75));
    if (!blob || blob.size > MAX_UPLOAD_BYTES) {
      setCameraError("The photo is larger than 5MB. Move closer to the card and try again.");
      return;
    }
    stopCamera();
    onChange(new File([blob], `cnic-${side}.jpg`, { type: "image/jpeg" }));
    setLocalError(null);
  }

  const label = side === "front" ? "CNIC Front Image" : "CNIC Back Image";
  const shownError = localError ?? error;

  return (
    <fieldset className="min-w-0 rounded-2xl border border-[#E6E8DF] bg-[#F8FAFC] p-3.5 sm:p-4">
      <legend className="px-1.5 text-[12px] font-semibold text-slate-800 print:hidden">
        {label} <span className="text-red-600" aria-hidden="true">*</span>
      </legend>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        className="sr-only"
        aria-label={`Upload ${label}`}
        onChange={handleFile}
      />
      {previewUrl ? (
        <div className="mt-2">
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt={`${label} preview`} className="aspect-video w-full object-contain" />
            <span className="absolute left-2 top-2 rounded-md bg-slate-950/90 px-2 py-1 text-[9px] font-semibold tracking-wide text-white">
              Ready to submit
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <button type="button" onClick={() => void openCamera()} className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <ScanLine className="h-3.5 w-3.5" strokeWidth={1.8} />
              Retake
            </button>
            <button type="button" onClick={openFilePicker} className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <ImageUp className="h-3.5 w-3.5" strokeWidth={1.8} />
              Replace
            </button>
            <button type="button" onClick={() => onChange(null)} className="flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50">
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-5 text-center">
          <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <ImageUp className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <p className="mt-2 text-[11px] leading-[1.65] text-slate-600">Place the card on a flat surface and keep all four corners visible.</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => void openCamera()} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-[11px] font-semibold text-white hover:bg-blue-700">
              <ScanLine className="h-3.5 w-3.5" strokeWidth={1.8} />
              Camera
            </button>
            <button type="button" onClick={openFilePicker} className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
              <ImageUp className="h-3.5 w-3.5" strokeWidth={1.8} />
              Upload
            </button>
          </div>
        </div>
      )}
      {cameraOpen && (
        <div className="mt-3 rounded-lg border border-slate-300 bg-slate-900 p-2">
          <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full rounded bg-black object-contain" />
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => void takePhoto()} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
              Capture photo
            </button>
            <button type="button" onClick={stopCamera} className="flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20">
              <X className="h-3.5 w-3.5" strokeWidth={2} />
              Cancel
            </button>
          </div>
        </div>
      )}
      {cameraError && <p role="alert" className="mt-2 text-xs text-red-600">{cameraError}</p>}
      {shownError && <p role="alert" className="mt-2 text-xs text-red-600">{shownError}</p>}
      <p className="mt-2 text-[10px] leading-relaxed text-slate-500">JPG, JPEG or PNG · Maximum 5MB · All corners visible</p>
    </fieldset>
  );
}
