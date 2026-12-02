"use client";

import { useEffect, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Command,
  Compass,
  FileText,
  Mic,
  Terminal,
} from "lucide-react";
import { PORTFOLIO } from "@/data/portfolio";
import { signalSound } from "@/lib/signal-sound";
import { cn } from "@/lib/utils";

interface FooterNavItem {
  id: string;
  label: string;
}

interface SiteFooterProps {
  navLinks: FooterNavItem[];
  dockVisible: boolean;
  voiceConfigured: boolean | null;
  voiceConnected: boolean;
  onSelectSection: (id: string) => void;
  onOpenPalette: () => void;
  onOpenTerminal: () => void;
  onStartAutopilot: () => void;
  onStartVoice: () => void;
}

function formatStudioClock(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "--:--:--";
  }
}

export function SiteFooter({
  navLinks,
  dockVisible,
  voiceConfigured,
  voiceConnected,
  onSelectSection,
  onOpenPalette,
  onOpenTerminal,
  onStartAutopilot,
  onStartVoice,
}: SiteFooterProps) {
  const [studioClock, setStudioClock] = useState<string | null>(null);

  useEffect(() => {
    setStudioClock(formatStudioClock());
    const id = window.setInterval(() => {
      setStudioClock(formatStudioClock());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const scrollToTop = () => {
    signalSound.playTick(760);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  const opencalls = PORTFOLIO.projects.find((p) => p.id === "opencalls");
  const invoiceo = PORTFOLIO.projects.find((p) => p.id === "invoiceo");

  const statusLabel = voiceConnected
    ? "VOICE SESSION LIVE"
    : voiceConfigured === true
      ? "LIVEKIT AGENT ONLINE"
      : voiceConfigured === null
        ? "CHECKING CARRIER"
        : "CALL LAB READY";

  const statusTone = voiceConnected || voiceConfigured === true
    ? "bg-[#38D9A9]"
    : voiceConfigured === null
      ? "bg-[#FF9F38] signal-pulse"
      : "bg-[#FF9F38]";

  return (
    <footer
      aria-label="Site footer"
      className={cn(
        "relative border-t border-[#2B303B] bg-[#0D0F13] text-[#C4C8D0] overflow-hidden",
        dockVisible ? "pb-36" : "pb-10"
      )}
    >
      {/* Calibrated top signal accent rule */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-[#FF5A1F] via-[#FF9F38]/55 to-transparent"
      />

      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-14 md:pt-16 space-y-12">
        {/* Upper studio patchbay grid */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_1.05fr]">
          {/* Col 1: Studio mark, colophon, and live IST studio clock */}
          <div className="space-y-5 min-w-0">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                scrollToTop();
              }}
              className="inline-flex items-center gap-3 text-[#EFF0F1] hover:text-[#FF9F38] transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <polygon
                  points="12,2 21,7 21,17 12,22 3,17 3,7"
                  stroke="#EFF0F1"
                  strokeWidth="1.5"
                />
                <circle cx="12" cy="12" r="3" fill="#FF5A1F" />
              </svg>
              <span className="font-semibold tracking-[0.06em] text-sm">
                {PORTFOLIO.person.brandMark}
              </span>
            </a>

            <p className="text-sm text-[#C4C8D0] leading-relaxed max-w-[38ch]">
              {PORTFOLIO.person.name}, {PORTFOLIO.person.currentHeadline}. Building production
              WebRTC and SIP voice agents, distributed gRPC control planes, and full-stack AI
              systems.
            </p>

            {/* Live IST clock & carrier telemetry strip */}
            <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-2 px-3.5 py-2.5 bg-[#121418] border border-[#2B303B] font-mono text-[11px] telemetry-nums">
              <span className="inline-flex items-center gap-2 text-[#EFF0F1]">
                <span className={cn("w-2 h-2 rounded-full", statusTone)} aria-hidden="true" />
                <span>{statusLabel}</span>
              </span>
              <span className="text-[#2B303B]" aria-hidden="true">
                |
              </span>
              <span className="text-[#9499A3]">
                IST{" "}
                <span className="text-[#EFF0F1]">
                  {studioClock ?? "UTC+5:30"}
                </span>
              </span>
            </div>
          </div>

          {/* Col 2: Real hash-anchor section directory */}
          <nav aria-label="Footer sections" className="space-y-4">
            <h3 className="text-xs font-semibold text-[#EFF0F1] tracking-wide">Sections</h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={() => onSelectSection(link.id)}
                    className="inline-flex items-center min-h-9 text-[#C4C8D0] hover:text-[#FF9F38] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Col 3: Direct channels + interactive studio controls */}
          <div className="space-y-5">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#EFF0F1] tracking-wide">
                Shipped &amp; Profiles
              </h3>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
                {opencalls?.liveUrl && (
                  <a
                    href={opencalls.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-9 text-[#EFF0F1] hover:text-[#FF5A1F] transition-colors"
                  >
                    <span>OpenCalls</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  </a>
                )}
                {invoiceo?.liveUrl && (
                  <a
                    href={invoiceo.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 min-h-9 text-[#EFF0F1] hover:text-[#FF9F38] transition-colors"
                  >
                    <span>invoiceo</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#FF9F38]" />
                  </a>
                )}
                <a
                  href={PORTFOLIO.person.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-9 text-[#C4C8D0] hover:text-[#EFF0F1] transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9499A3]" />
                </a>
                <a
                  href={PORTFOLIO.person.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-9 text-[#C4C8D0] hover:text-[#EFF0F1] transition-colors"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9499A3]" />
                </a>
                <a
                  href={PORTFOLIO.person.medium}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-9 text-[#C4C8D0] hover:text-[#38D9A9] transition-colors"
                >
                  <span>Medium</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#38D9A9]" />
                </a>
                <a
                  href={PORTFOLIO.person.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-9 text-[#C4C8D0] hover:text-[#EFF0F1] transition-colors"
                >
                  <span>X</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9499A3]" />
                </a>
                <a
                  href={PORTFOLIO.person.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-9 text-[#C4C8D0] hover:text-[#FF9F38] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#FF9F38]" />
                  <span>Resume</span>
                </a>
              </div>
            </div>

            {/* Interactive studio console quick actions */}
            <div className="pt-3 border-t border-[#232833] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  signalSound.playHudOpen();
                  onOpenPalette();
                }}
                className="hud-btn inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 bg-[#161920] border border-[#2B303B] font-mono text-[11px] text-[#C4C8D0] hover:text-[#EFF0F1] hover:border-[#FF9F38] cursor-pointer"
              >
                <Command className="w-3 h-3 text-[#FF9F38]" />
                <span>Launcher</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  signalSound.playHudOpen();
                  onOpenTerminal();
                }}
                className="hud-btn inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 bg-[#161920] border border-[#2B303B] font-mono text-[11px] text-[#C4C8D0] hover:text-[#38D9A9] hover:border-[#38D9A9] cursor-pointer"
              >
                <Terminal className="w-3 h-3 text-[#38D9A9]" />
                <span>Signal CLI</span>
              </button>

              <button
                type="button"
                onClick={onStartAutopilot}
                className="hud-btn inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 bg-[#161920] border border-[#2B303B] font-mono text-[11px] text-[#C4C8D0] hover:text-[#FF9F38] hover:border-[#FF9F38] cursor-pointer"
              >
                <Compass className="w-3 h-3 text-[#FF5A1F]" />
                <span>Guided tour</span>
              </button>

              {voiceConfigured && (
                <button
                  type="button"
                  onClick={onStartVoice}
                  className="hud-btn inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 bg-[#FF5A1F] text-[#121418] font-mono font-semibold text-[11px] hover:bg-[#ff6d38] cursor-pointer"
                >
                  <Mic className="w-3 h-3" />
                  <span>Talk to AI</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Architectural chassis silkscreen wordmark */}
        <div
          aria-hidden="true"
          className="pt-6 border-t border-[#232833] select-none overflow-hidden"
        >
          <div className="flex items-end justify-between gap-4">
            <span className="font-sans font-extrabold tracking-[-0.04em] leading-[0.86] text-[clamp(2.4rem,9.2vw,7.25rem)] text-[#181C24] border-b border-[#232833] pb-1">
              SIGNAL ROOM
            </span>
            <span className="hidden md:inline-block font-mono text-[11px] text-[#9499A3]/70 telemetry-nums pb-2 shrink-0">
              48KHZ // FULL-DUPLEX VOICE ARCHITECTURE
            </span>
          </div>
        </div>

        {/* Bottom colophon & keyboard legend */}
        <div className="pt-4 border-t border-[#232833] flex flex-wrap items-center justify-between gap-4 text-xs text-[#9499A3]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[#C4C8D0]">
              © 2026 {PORTFOLIO.person.name}
            </span>
            <span aria-hidden="true" className="text-[#3B4252]">
              /
            </span>
            <span>{PORTFOLIO.person.location}</span>
            <span aria-hidden="true" className="hidden sm:inline text-[#3B4252]">
              /
            </span>
            <span className="hidden sm:inline font-mono text-[11px]">
              LiveKit WebRTC · ElevenLabs TTS · Next.js · Three.js
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 font-mono text-[11px] text-[#9499A3]">
              <kbd className="px-1.5 py-0.5 bg-[#161920] border border-[#2B303B] text-[#C4C8D0]">
                ⌘K
              </kbd>
              <span>Search</span>
              <kbd className="px-1.5 py-0.5 bg-[#161920] border border-[#2B303B] text-[#C4C8D0] ml-1">
                `
              </kbd>
              <span>Shell</span>
              <kbd className="px-1.5 py-0.5 bg-[#161920] border border-[#2B303B] text-[#C4C8D0] ml-1">
                M
              </kbd>
              <span>Mute</span>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="hud-btn inline-flex items-center gap-1.5 min-h-10 px-3 py-1.5 bg-[#161920] border border-[#2B303B] font-mono text-[11px] text-[#EFF0F1] hover:border-[#FF9F38] hover:text-[#FF9F38] cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
