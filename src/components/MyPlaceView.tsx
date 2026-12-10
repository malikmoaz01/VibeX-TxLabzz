"use client";

import { useEffect, useRef, useState } from "react";
import {
  Building2,
  Check,
  Compass,
  Copy,
  ExternalLink,
  MapPin,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { PortalUser } from "@/types/portal";

const OFFICE_INFO = {
  company: "TxLabz",
  addressLines: ["13 D-1, E2, Town House # 1,", "Gulberg 3, Lahore"],
  addressText: "13 D-1, E2, Town House # 1,\nGulberg 3, Lahore",
  coordinates: '31°30\'28.7"N 74°20\'10.5"E',
  mapsUrl: "https://goo.gl/maps/vSVZYjmzCoec6LaB9",
};

const ALL_DETAILS_TEXT = [
  `Company: ${OFFICE_INFO.company}`,
  `Address: ${OFFICE_INFO.addressLines.join(" ")}`,
  `GPS Coordinates: ${OFFICE_INFO.coordinates}`,
  `Google Maps: ${OFFICE_INFO.mapsUrl}`,
].join("\n");

type CopyKey = "address" | "coordinates" | "maps" | "all";

async function copyText(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function MyPlaceView({ initialUser }: { initialUser: PortalUser | null }) {
  const [copiedKey, setCopiedKey] = useState<CopyKey | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy(key: CopyKey, value: string, label: string) {
    try {
      await copyText(value);
      setCopiedKey(key);
      setToastMessage(`${label} copied to clipboard.`);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setCopiedKey(null);
        setToastMessage(null);
      }, 2600);
    } catch {
      setToastMessage("Could not copy to clipboard. Please copy manually.");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setToastMessage(null), 2600);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      <Navbar user={initialUser} />

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 animate-[fade-in_180ms_ease-out] px-4 py-8 sm:px-6"
      >
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200/80 bg-indigo-50/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-indigo-700 uppercase">
              <Building2 className="h-3 w-3" aria-hidden="true" />
              {OFFICE_INFO.company} Office
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              My Place
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Official office address, GPS coordinates, and directions for{" "}
              {OFFICE_INFO.company}.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              void handleCopy("all", ALL_DETAILS_TEXT, "All office details")
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-150 hover:bg-blue-700 active:scale-[0.98]"
          >
            {copiedKey === "all" ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Copied All Details
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy All Details
              </>
            )}
          </button>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow duration-200 hover:shadow-sm sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                    Company
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900">
                    {OFFICE_INFO.company}
                  </p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Gulberg 3 · Lahore
              </span>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {/* Address Section */}
            <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm">
              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                      Office Address
                    </p>
                    <h2 className="text-base font-semibold text-slate-900">
                      Street Location
                    </h2>
                  </div>
                </div>
                <address className="mt-4 text-sm leading-6 text-slate-700 not-italic">
                  {OFFICE_INFO.addressLines[0]}
                  <br />
                  {OFFICE_INFO.addressLines[1]}
                </address>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      "address",
                      OFFICE_INFO.addressText,
                      "Office address",
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
                >
                  {copiedKey === "address" ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      Address Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      Copy Address
                    </>
                  )}
                </button>
              </div>
            </section>

            {/* GPS Coordinates Section */}
            <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm">
              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                      Navigation
                    </p>
                    <h2 className="text-base font-semibold text-slate-900">
                      GPS Coordinates
                    </h2>
                  </div>
                </div>
                <p className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-medium text-slate-800">
                  {OFFICE_INFO.coordinates}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      "coordinates",
                      OFFICE_INFO.coordinates,
                      "GPS coordinates",
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
                >
                  {copiedKey === "coordinates" ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      Coordinates Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      Copy Coordinates
                    </>
                  )}
                </button>
              </div>
            </section>

            {/* Google Maps Section */}
            <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow duration-200 hover:shadow-sm md:col-span-2 lg:col-span-1">
              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <ExternalLink className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
                      Directions
                    </p>
                    <h2 className="text-base font-semibold text-slate-900">
                      Google Maps Location
                    </h2>
                  </div>
                </div>
                <a
                  href={OFFICE_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium break-all text-blue-600 underline-offset-4 transition-colors hover:text-blue-700 hover:underline"
                >
                  {OFFICE_INFO.mapsUrl}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-6 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row lg:flex-col xl:flex-row">
                <a
                  href={OFFICE_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-slate-800 active:scale-[0.98]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Open Map
                </a>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(
                      "maps",
                      OFFICE_INFO.mapsUrl,
                      "Google Maps URL",
                    )
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
                >
                  {copiedKey === "maps" ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      URL Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      Copy URL
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex animate-[fade-in_150ms_ease-out] items-center gap-2.5 rounded-xl border border-emerald-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          {toastMessage}
        </div>
      )}
    </div>
  );
}
