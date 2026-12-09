"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import GuideIcon, { type GuideIconName } from "@/components/GuideIcon";

export const PITCH_TOUR_DISMISSED_KEY = "darkit:pitch-tour-dismissed";
export const PITCH_TOUR_ACTIVE_KEY = "darkit:pitch-tour-active";
export const PITCH_TOUR_PROGRESS_KEY = "darkit:pitch-tour-progress";
export const PITCH_TOUR_START_EVENT = "darkit:pitch-tour-start";

interface PitchStep {
  id: string;
  step: number;
  label: string;
  detail: string;
  href: string;
  routes: string[];
  icon: GuideIconName;
}

export const PITCH_TOUR_STEPS: PitchStep[] = [
  {
    id: "inject",
    step: 1,
    label: "Inject order",
    detail: "Swiggy / Zomato ticket lands in Live Orders",
    href: "/live-orders?action=inject",
    routes: ["/live-orders", "/orders"],
    icon: "ticket",
  },
  {
    id: "cook",
    step: 2,
    label: "Start Prep",
    detail: "Auto-deduct recipe stock + 80mm KOT",
    href: "/cook",
    routes: ["/cook", "/kds"],
    icon: "cook",
  },
  {
    id: "dispatch",
    step: 3,
    label: "Assign rider",
    detail: "Confirm pickup, then mark dispatched",
    href: "/dispatch",
    routes: ["/dispatch"],
    icon: "truck",
  },
  {
    id: "gst",
    step: 4,
    label: "GST & profit",
    detail: "Invoice, then Tally / Zoho export",
    href: "/invoices",
    routes: ["/invoices"],
    icon: "chart",
  },
];

function readProgress(): string[] {
  try {
    const raw = window.localStorage.getItem(PITCH_TOUR_PROGRESS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

export interface PitchWalkthroughBarProps {
  /** Auto-surface the tour whenever the demo sandbox is active. */
  demoSandboxEnabled?: boolean;
}

/**
 * Dismissible 4-step guided pitch walkthrough.
 *
 * Auto-appears in demo sandbox mode, can be forced with `?tour=1`, reopened from
 * the ⌘K palette or the top-bar button (both dispatch
 * `darkit:pitch-tour-start`), and never returns on its own once dismissed.
 */
export function PitchWalkthroughBar({
  demoSandboxEnabled = false,
}: PitchWalkthroughBarProps) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);

  // Initial visibility + persisted progress
  useEffect(() => {
    const progress = readProgress();
    setCompleted(progress);

    let params: URLSearchParams | null = null;
    try {
      params = new URLSearchParams(window.location.search);
    } catch {
      params = null;
    }
    const forced = params?.get("tour") === "1";

    try {
      if (forced) {
        window.localStorage.setItem(PITCH_TOUR_DISMISSED_KEY, "false");
        window.localStorage.setItem(PITCH_TOUR_ACTIVE_KEY, "true");
        setVisible(true);
        return;
      }
      const dismissed =
        window.localStorage.getItem(PITCH_TOUR_DISMISSED_KEY) === "true";
      const explicitlyStarted =
        window.localStorage.getItem(PITCH_TOUR_ACTIVE_KEY) === "true";
      setVisible(!dismissed && (demoSandboxEnabled || explicitlyStarted));
    } catch {
      setVisible(demoSandboxEnabled);
    }
  }, [demoSandboxEnabled]);

  // Reopen requests coming from ⌘K or the top bar
  useEffect(() => {
    const onStart = () => {
      try {
        window.localStorage.setItem(PITCH_TOUR_DISMISSED_KEY, "false");
        window.localStorage.setItem(PITCH_TOUR_ACTIVE_KEY, "true");
      } catch {
        // ignore storage failures
      }
      setCompleted(readProgress());
      setVisible(true);
    };
    window.addEventListener(PITCH_TOUR_START_EVENT, onStart);
    return () => window.removeEventListener(PITCH_TOUR_START_EVENT, onStart);
  }, []);

  // Live completion detection based on the station the presenter lands on
  useEffect(() => {
    if (!pathname) return;
    const matched = PITCH_TOUR_STEPS.filter((step) =>
      step.routes.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`),
      ),
    ).map((step) => step.id);
    if (matched.length === 0) return;

    setCompleted((prev) => {
      const next = Array.from(new Set([...prev, ...matched]));
      if (next.length === prev.length) return prev;
      try {
        window.localStorage.setItem(
          PITCH_TOUR_PROGRESS_KEY,
          JSON.stringify(next),
        );
      } catch {
        // ignore storage failures
      }
      return next;
    });
  }, [pathname]);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(PITCH_TOUR_DISMISSED_KEY, "true");
      window.localStorage.setItem(PITCH_TOUR_ACTIVE_KEY, "false");
    } catch {
      // ignore storage failures
    }
    setVisible(false);
  }, []);

  const restart = useCallback(() => {
    try {
      window.localStorage.removeItem(PITCH_TOUR_PROGRESS_KEY);
      window.localStorage.setItem(PITCH_TOUR_DISMISSED_KEY, "false");
      window.localStorage.setItem(PITCH_TOUR_ACTIVE_KEY, "true");
    } catch {
      // ignore storage failures
    }
    setCompleted([]);
  }, []);

  const activeStepId = useMemo(() => {
    const next = PITCH_TOUR_STEPS.find((step) => !completed.includes(step.id));
    return next?.id ?? null;
  }, [completed]);

  if (!visible) return null;

  const completedCount = completed.length;

  return (
    <div
      role="region"
      aria-label="Guided pitch walkthrough"
      className="pointer-events-none fixed inset-x-0 bottom-14 z-40 flex justify-center px-3 md:bottom-3"
    >
      <div className="pointer-events-auto w-full max-w-3xl rounded-lg border border-white/[0.1] bg-[#0e0e11]/95 shadow-[0_8px_32px_rgba(0,0,0,0.55)] backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-3 py-1.5">
          <p className="flex min-w-0 items-center gap-2 text-[11px] font-semibold text-zinc-200">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded border border-white/[0.1] bg-[#151519] font-mono text-[9px] text-zinc-300">
              {completedCount}/4
            </span>
            <span className="truncate">Guided Pitch Tour</span>
            <span className="hidden shrink-0 text-[10px] font-normal text-zinc-500 sm:inline">
              Order → Kitchen → Rider → GST
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={restart}
              className="rounded px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 transition-colors hover:bg-[#151519] hover:text-zinc-200"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss guided pitch tour"
              className="grid h-5 w-5 place-items-center rounded text-zinc-500 transition-colors hover:bg-[#151519] hover:text-zinc-200"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-3 w-3"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>

        <ol className="grid grid-cols-2 gap-1 p-1.5 sm:grid-cols-4">
          {PITCH_TOUR_STEPS.map((step) => {
            const done = completed.includes(step.id);
            const active = !done && step.id === activeStepId;
            return (
              <li key={step.id}>
                <Link
                  href={step.href}
                  aria-current={active ? "step" : undefined}
                  className={`flex h-full items-start gap-2 rounded-md border px-2 py-1.5 transition-colors ${
                    active
                      ? "border-white/[0.18] bg-[#1d1d22] text-zinc-100"
                      : done
                        ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-100"
                        : "border-transparent bg-[#151519]/60 text-zinc-400 hover:border-white/[0.1] hover:text-zinc-200"
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border font-mono text-[9px] ${
                      done
                        ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                        : active
                          ? "border-white/[0.25] bg-[#27272e] text-zinc-100"
                          : "border-white/[0.1] text-zinc-500"
                    }`}
                  >
                    {done ? (
                      <GuideIcon name="check" className="h-2.5 w-2.5" />
                    ) : (
                      step.step
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 truncate text-[11px] font-medium">
                      <GuideIcon
                        name={step.icon}
                        className="h-3 w-3 shrink-0 opacity-70"
                      />
                      {step.label}
                    </span>
                    <span className="mt-0.5 hidden truncate text-[10px] leading-4 text-zinc-500 sm:block">
                      {step.detail}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default PitchWalkthroughBar;
