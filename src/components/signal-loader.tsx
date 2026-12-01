"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PORTFOLIO } from "@/data/portfolio";
import { cn } from "@/lib/utils";

const SESSION_BOOT_KEY = "signal-room-booted-v1";

const EQ_BARS = [
  { delay: "0ms", height: 14 },
  { delay: "110ms", height: 26 },
  { delay: "220ms", height: 34 },
  { delay: "70ms", height: 42 },
  { delay: "180ms", height: 30 },
  { delay: "290ms", height: 22 },
  { delay: "140ms", height: 14 },
];

export function SignalCalibrationMark({
  size = 112,
  locked = false,
  className,
}: {
  size?: number;
  locked?: boolean;
  className?: string;
}) {
  const accent = locked ? "#38D9A9" : "#FF9F38";
  const innerAccent = locked ? "#38D9A9" : "#FF5A1F";

  return (
    <div
      className={cn("relative inline-flex items-center justify-center select-none", className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        className="absolute inset-0 w-full h-full"
      >
        {/* Outer calibrated broadcast ring */}
        <circle
          cx="60"
          cy="60"
          r="54"
          stroke={accent}
          strokeWidth="1.25"
          strokeDasharray="24 10 8 10"
          opacity="0.82"
          className="loader-spin-cw"
        />
        {/* Counter-rotating signal aperture */}
        <circle
          cx="60"
          cy="60"
          r="42"
          stroke={innerAccent}
          strokeWidth="1.75"
          strokeDasharray="36 16 12 16"
          opacity="0.9"
          className="loader-spin-ccw"
        />
        {/* Inner phosphor mint lock ring */}
        <circle
          cx="60"
          cy="60"
          r="31"
          stroke="#38D9A9"
          strokeWidth="1"
          strokeDasharray="4 6"
          opacity={locked ? "0.95" : "0.45"}
        />
        {/* Axis crosshairs */}
        <line x1="2" y1="60" x2="14" y2="60" stroke={accent} strokeWidth="1" opacity="0.65" />
        <line x1="106" y1="60" x2="118" y2="60" stroke={accent} strokeWidth="1" opacity="0.65" />
        <line x1="60" y1="2" x2="60" y2="14" stroke={accent} strokeWidth="1" opacity="0.65" />
        <line x1="60" y1="106" x2="60" y2="118" stroke={accent} strokeWidth="1" opacity="0.65" />
      </svg>

      {/* Core 7-band STFT equalizer pulse */}
      <div className="relative z-10 flex items-center justify-center gap-[3px]">
        {EQ_BARS.map((bar, idx) => (
          <span
            key={idx}
            className="loader-eq-bar w-[2.5px] rounded-[1px]"
            style={{
              height: `${Math.round((bar.height / 112) * size)}px`,
              animationDelay: bar.delay,
              backgroundColor: locked
                ? "#38D9A9"
                : idx === 3
                  ? "#FF5A1F"
                  : idx === 2 || idx === 4
                    ? "#FF9F38"
                    : "#38D9A9",
            }}
          />
        ))}
      </div>
    </div>
  );
}

interface SignalBootLoaderProps {
  irisReady: boolean;
  replayKey?: number;
  onComplete: () => void;
}

export function SignalBootLoader({
  irisReady,
  replayKey = 0,
  onComplete,
}: SignalBootLoaderProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(14);
  const [locked, setLocked] = useState(false);

  const irisReadyRef = useRef(irisReady);
  irisReadyRef.current = irisReady;

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const completedRef = useRef(false);

  const finishBoot = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      window.sessionStorage.setItem(SESSION_BOOT_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
    onCompleteRef.current();
  };

  useEffect(() => {
    const isReplay = replayKey > 0;
    completedRef.current = false;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced && !isReplay) {
      finishBoot();
      return;
    }

    if (!isReplay) {
      try {
        if (window.sessionStorage.getItem(SESSION_BOOT_KEY) === "1") {
          finishBoot();
          return;
        }
      } catch {
        // Ignore storage errors
      }
    }

    setVisible(true);
    setLocked(false);
    setProgress(16);

    const startTime = performance.now();
    const minDurationMs = 680;
    const hardCapMs = 1150;
    let lockTimer: number | null = null;
    let rafId: number | null = null;
    let cancelled = false;

    const step = (now: number) => {
      if (cancelled || completedRef.current) return;
      const elapsed = now - startTime;
      const ready = irisReadyRef.current || elapsed >= hardCapMs;

      if (elapsed < minDurationMs) {
        const eased = 16 + Math.round((elapsed / minDurationMs) * 74);
        setProgress(Math.min(90, eased));
        rafId = window.requestAnimationFrame(step);
        return;
      }

      if (!ready) {
        const creep = 90 + Math.min(8, Math.round(((elapsed - minDurationMs) / 450) * 8));
        setProgress(creep);
        rafId = window.requestAnimationFrame(step);
        return;
      }

      setProgress(100);
      setLocked(true);
      lockTimer = window.setTimeout(() => {
        if (!cancelled) finishBoot();
      }, 170);
    };

    rafId = window.requestAnimationFrame(step);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishBoot();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (lockTimer !== null) window.clearTimeout(lockTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [replayKey]);

  const stageLabel =
    progress < 45
      ? "01 // CALIBRATING AUDIO CLOCK 48KHZ"
      : progress < 92
        ? "02 // SYNCING 3D ACOUSTIC IRIS"
        : "03 // SIGNAL LOCKED";

  return (
    <>
      <noscript>
        <style>{`#signal-boot-loader{display:none!important;}`}</style>
      </noscript>
      <AnimatePresence>
        {visible && (
          <motion.div
            id="signal-boot-loader"
            key={`boot-${replayKey}`}
            role="status"
            aria-live="polite"
            aria-label="Calibrating Signal Room interface"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0, transition: { duration: 0.16 } }
                : {
                    y: "-100%",
                    opacity: 0.96,
                    transition: { duration: 0.44, ease: [0.16, 1, 0.3, 1] },
                  }
            }
            onClick={finishBoot}
            className="fixed inset-0 z-[70] bg-[#121418] signal-grid flex flex-col items-center justify-center px-6 cursor-pointer select-none"
          >
            {/* Top hairline signal bar */}
            <div className="fixed top-0 left-0 right-0 h-[2px] bg-[#22262E]">
              <div
                className={cn(
                  "h-full transition-[width,background-color] duration-150",
                  locked ? "bg-[#38D9A9]" : "bg-[#FF5A1F]"
                )}
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Center calibrated aperture box */}
            <div className="hud-frame relative w-full max-w-sm bg-[#161920]/95 border border-[#2B303B] px-7 py-8 flex flex-col items-center text-center">
              <div className="w-full flex items-center justify-between font-mono text-[10px] tracking-wider text-[#9499A3] mb-6 telemetry-nums">
                <span>{PORTFOLIO.person.brandMark}</span>
                <span className={locked ? "text-[#38D9A9]" : "text-[#FF9F38]"}>
                  {String(progress).padStart(2, "0")}%
                </span>
              </div>

              <SignalCalibrationMark size={116} locked={locked} />

              <div className="mt-6 space-y-2 w-full">
                <div className="font-mono text-[11px] tracking-wider text-[#EFF0F1]">
                  {PORTFOLIO.person.name.toUpperCase()}
                </div>
                <div
                  className={cn(
                    "font-mono text-[10px] tracking-wider telemetry-nums transition-colors",
                    locked ? "text-[#38D9A9]" : "text-[#9499A3]"
                  )}
                >
                  {stageLabel}
                </div>

                {/* Precision signal progress track */}
                <div className="mt-3 h-1 w-full bg-[#121418] border border-[#2B303B] overflow-hidden">
                  <div
                    className={cn(
                      "h-full transition-[width,background-color] duration-150",
                      locked ? "bg-[#38D9A9]" : "bg-[#FF5A1F]"
                    )}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>

            <span className="mt-5 font-mono text-[10px] tracking-wider text-[#9499A3]/75">
              CLICK OR PRESS ESC TO SKIP
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
