import Link from "next/link";
import GuideIcon from "@/components/GuideIcon";
import {
  HERO_TELEMETRY,
  LifecycleStrip,
  OwnerTelemetryPreview,
  PainPointMatrix,
} from "@/components/LandingSections";
import { isDemoSandboxEnabled } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV_LINKS = [
  { href: "#capabilities", label: "Capabilities" },
  { href: "#workflow", label: "Workflow" },
  { href: "#roi", label: "ROI & GST" },
  { href: "#live-preview", label: "Live Preview" },
];

const ROI_ROWS = [
  {
    label: "Invoice series",
    value: "INV/2026-27/K1/0042",
    hint: "Auto-numbered per kitchen, per financial year",
  },
  {
    label: "SAC code",
    value: "996331",
    hint: "Restaurant & cloud kitchen service supply",
  },
  {
    label: "Tax split",
    value: "CGST 2.5% + SGST 2.5%",
    hint: "Switch to IGST automatically on inter-state supply",
  },
  {
    label: "Exports",
    value: "Tally CSV · Zoho CSV · GSTR-1 JSON",
    hint: "One click from the GST & Tally station",
  },
];

export default function HomePage() {
  const demoEnabled = isDemoSandboxEnabled();
  const demoHref = demoEnabled ? "/owner" : "/login";
  const tourHref = demoEnabled ? "/owner?tour=1" : "/login";

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-indigo-500/30">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md border border-white/[0.1] bg-[#151519] text-[11px] font-bold tracking-tighter text-zinc-100">
              DK
            </span>
            <span className="text-sm font-semibold tracking-tight">DarKitOS</span>
            <span className="hidden rounded border border-white/[0.08] bg-[#151519] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline">
              v6
            </span>
          </Link>

          <nav
            aria-label="Product sections"
            className="hidden items-center gap-6 text-xs font-medium text-zinc-400 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-zinc-100"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex h-8 items-center rounded-md border border-white/[0.08] bg-[#151519] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:text-zinc-100"
            >
              Sign In
            </Link>
            <Link
              href={demoHref}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-100 px-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              Launch Live Demo
              <GuideIcon name="arrow" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#151519] px-3 py-1.5 text-[11px] font-medium text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Built for Indian cloud kitchen owners &amp; multi-brand operators
            </p>

            <h1 className="mt-5 max-w-2xl text-balance text-[clamp(2.3rem,5.4vw,3.9rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-white">
              One Operating System for Multi-Brand Cloud Kitchens.
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-7 text-zinc-400 sm:text-base sm:leading-8">
              Stop stitching together three aggregator tablets, a stock sheet on
              someone&apos;s phone and a month-end GST scramble. DarKitOS runs
              orders, kitchens, recipes, couriers and accounts in one real-time
              control center — across every brand and every hub you operate.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Link
                href={demoHref}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-zinc-100 px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-white"
              >
                Launch Live Kitchen Demo
                <GuideIcon name="arrow" className="h-4 w-4" />
              </Link>
              <Link
                href="/onboarding"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-[#151519] px-5 text-sm font-semibold text-zinc-200 transition-colors hover:border-white/[0.2] hover:text-white"
              >
                Set Up Your Kitchen (2 Mins)
              </Link>
            </div>

            <p className="mt-3 text-[11px] leading-5 text-zinc-500">
              Demo workspace uses sample Indian order data. No real orders,
              payments or customer details are used.
            </p>

            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-white/[0.06] pt-5">
              {[
                { term: "Hubs live", detail: "4 Indian cities" },
                { term: "Virtual brands", detail: "Burger → Bowl" },
                { term: "GST ready", detail: "SAC 996331" },
              ].map((stat) => (
                <div key={stat.term}>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                    {stat.term}
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-zinc-200">
                    {stat.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div id="live-preview" className="scroll-mt-20">
            <OwnerTelemetryPreview />
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-zinc-500">
              <span className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-emerald-400" />
                Live Supabase realtime sync
              </span>
              <span className="tabular-nums">
                {HERO_TELEMETRY.hubs.join(" · ")}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {HERO_TELEMETRY.brands.map((brand) => (
                <span
                  key={brand}
                  className="rounded-md border border-white/[0.06] bg-[#151519] px-2 py-1 text-[10px] font-medium text-zinc-400"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section
          id="capabilities"
          className="scroll-mt-16 border-t border-white/[0.06] bg-[#0e0e11]"
        >
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                Pain point → solution
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Four things that break a cloud kitchen. Fixed natively.
              </h2>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                No plugin stack, no middleware glue. Each pillar is part of the
                same operational record, so stock, tickets and tax never
                disagree with each other.
              </p>
            </div>
            <div className="mt-7">
              <PainPointMatrix />
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className="scroll-mt-16 border-t border-white/[0.06]">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                  One ticket, end to end
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Follow a single order through the whole business.
                </h2>
              </div>
              <Link
                href={tourHref}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-white/[0.1] bg-[#151519] px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.2] hover:text-white"
              >
                Start the 4-step guided tour
                <GuideIcon name="arrow" className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-7">
              <LifecycleStrip />
            </div>
            <p className="mt-4 flex items-start gap-2.5 rounded-lg border border-white/[0.06] bg-[#0e0e11] px-4 py-3 text-xs leading-5 text-zinc-400">
              <GuideIcon
                name="info"
                className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
              />
              <span>
                The same ticket key survives intake → KDS → stock deduction →
                dispatch → invoice, so an aggregator cancellation is reconciled
                against real ingredient loss instead of a guess.
              </span>
            </p>
          </div>
        </section>

        {/* ROI & GST */}
        <section
          id="roi"
          className="scroll-mt-16 border-t border-white/[0.06] bg-[#0e0e11]"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-6 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                ROI &amp; Indian GST
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Day-1 compliant books, without a CA chase.
              </h2>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                Every ticket produces a tax invoice with the right place of
                supply, HSN/SAC and CGST/SGST or IGST split. Credit notes for
                cancellations and Razorpay UPI settlements reconcile against the
                same invoice series your accountant already files.
              </p>
              <ul className="mt-5 space-y-2.5">
                {[
                  "Place-of-supply aware: Haryana 06, UP 09, Delhi 07, Maharashtra 27, Karnataka 29",
                  "GSTR-1 ready JSON plus Tally and Zoho voucher CSVs",
                  "Razorpay UPI capture, refunds and cost-of-loss tracking per stage",
                  "Recipe-level food cost so margin is visible on the same screen as revenue",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs leading-5 text-zinc-400"
                  >
                    <GuideIcon
                      name="check"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300/80"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-lg border border-white/[0.06] bg-[#151519] px-3.5 py-2.5 text-[11px] leading-5 text-zinc-500">
                Illustrative numbers are drawn from the demo dataset. Pilot
                targets are not guarantees of savings.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#09090b]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
                <span className="text-xs font-semibold text-zinc-200">
                  Tax invoice · sample
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  ₹ INR
                </span>
              </div>
              <dl className="divide-y divide-white/[0.06]">
                {ROI_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-start justify-between gap-4 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <dt className="text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                        {row.label}
                      </dt>
                      <dd className="mt-0.5 text-[11px] leading-4 text-zinc-500">
                        {row.hint}
                      </dd>
                    </div>
                    <dd className="shrink-0 text-right font-mono text-xs text-zinc-200 tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
                <div className="flex items-center justify-between px-4 py-3">
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-zinc-500">
                    Sample order ₹612.00
                  </dt>
                  <dd className="font-mono text-xs text-zinc-200 tabular-nums">
                    ₹15.30 CGST · ₹15.30 SGST · ₹642.60 total
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-2 border-t border-white/[0.06] px-4 py-3">
                <span className="rounded-md border border-white/[0.08] bg-[#151519] px-2 py-1 text-[10px] font-medium text-zinc-300">
                  Export Tally CSV
                </span>
                <span className="rounded-md border border-white/[0.08] bg-[#151519] px-2 py-1 text-[10px] font-medium text-zinc-300">
                  Export Zoho CSV
                </span>
                <span className="rounded-md border border-white/[0.08] bg-[#151519] px-2 py-1 text-[10px] font-medium text-zinc-300">
                  GSTR-1 JSON
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-white/[0.06]">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-white/[0.08] bg-[#0e0e11] p-6 sm:p-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  Pitch it in 90 seconds. Run it in two minutes.
                </h2>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Launch the demo workspace with four hubs and four brands
                  already trading, or set up your own kitchen hub, virtual brand
                  and GST profile now — your command center opens instantly.
                </p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Link
                  href={demoHref}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-zinc-100 px-4 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
                >
                  Launch Live Kitchen Demo
                  <GuideIcon name="arrow" className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/onboarding"
                  className="inline-flex h-10 items-center justify-center rounded-md border border-white/[0.1] bg-[#151519] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/[0.2] hover:text-white"
                >
                  Set Up Your Kitchen (2 Mins)
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-5 text-[11px] text-zinc-500 sm:px-6">
          <span className="flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded border border-white/[0.1] bg-[#151519] text-[9px] font-bold text-zinc-300">
              DK
            </span>
            DarKitOS · Cloud kitchen operating system
          </span>
          <span className="flex items-center gap-4">
            <Link href="/login" className="hover:text-zinc-300">
              Sign In
            </Link>
            <Link href="/onboarding" className="hover:text-zinc-300">
              Onboarding
            </Link>
            <span className="tabular-nums">Made for Indian kitchens</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
