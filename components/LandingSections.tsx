import GuideIcon, { type GuideIconName } from "@/components/GuideIcon";

/**
 * Pure, dependency-free landing page sections.
 *
 * Kept free of hooks, `next/link` and router context so the marketing page can
 * be server-rendered (and unit-tested) without any client runtime.
 */

export interface LandingPillar {
  id: string;
  kicker: string;
  title: string;
  body: string;
  proof: string[];
  icon: GuideIconName;
}

export const PAIN_POINT_PILLARS: LandingPillar[] = [
  {
    id: "multi-brand",
    kicker: "01 · Multi-brand & multi-hub control",
    title: "Four brands. Four hubs. One control room.",
    body: "BurgerForge, TacoMatrix, WingProtocol and GreenBowl run across Gurugram, Noida, South Delhi and Cyber City without a second spreadsheet — brand ⇄ kitchen permissions decide what can be cooked where.",
    proof: [
      "Brand-kitchen authorization matrix",
      "Owner / Manager / Cook / Dispatch scopes",
    ],
    icon: "brand",
  },
  {
    id: "stock",
    kicker: "02 · Recipe-linked stock & loss prevention",
    title: "Stock leaves the shelf when cooking starts — not at month end.",
    body: "Ingredients are deducted atomically the moment a ticket moves PENDING → PREPARING, so recipe cost and food loss stay truthful. Cancellations record food/labor loss versus post-pickup aggregator claims.",
    proof: [
      "Atomic recipe deduction on Start Prep",
      "Stage-aware cancellations & inter-kitchen transfers",
    ],
    icon: "box",
  },
  {
    id: "kds",
    kicker: "03 · Touch kitchen screen & 80mm KOTs",
    title: "A kitchen screen with zero financial noise.",
    body: "Cooks see tickets, timers and the next action only. Web Audio SLA chimes fire before an order breaks its promise, USB barcode and weighing scales receive stock, and 80mm thermal KOTs print on tap.",
    proof: [
      "SLA breach chimes + prep timers",
      "HID barcode / scale receiving · 80mm KOT bridge",
    ],
    icon: "cook",
  },
  {
    id: "gst",
    kicker: "04 · Day-1 Indian GST & Tally/Zoho exports",
    title: "GST invoicing that your CA can file on day one.",
    body: "Every order carries CGST/SGST or IGST under SAC 996331 with the correct place of supply. Razorpay UPI captures settle against the invoice, and Tally or Zoho CSVs download in one click.",
    proof: [
      "Automatic tax invoices + credit notes",
      "1-click Tally CSV · Zoho CSV · GSTR-1 JSON",
    ],
    icon: "ticket",
  },
];

export const LIFECYCLE_STEPS = [
  {
    id: "intake",
    label: "Order Intake",
    detail: "Swiggy, Zomato or Direct Web land in one queue",
    icon: "list" as GuideIconName,
  },
  {
    id: "kds",
    label: "Kitchen KDS",
    detail: "Start Prep with SLA timers and 80mm KOT",
    icon: "cook" as GuideIconName,
  },
  {
    id: "stock",
    label: "Stock Deduction",
    detail: "Recipe ingredients deducted atomically",
    icon: "box" as GuideIconName,
  },
  {
    id: "dispatch",
    label: "Courier Dispatch",
    detail: "Assign rider, confirm pickup, mark dispatched",
    icon: "truck" as GuideIconName,
  },
  {
    id: "gst",
    label: "GST & Profit",
    detail: "Invoice, UPI settlement and export files",
    icon: "chart" as GuideIconName,
  },
] as const;

export const HERO_TELEMETRY = {
  revenue: "₹1,24,500",
  lossPrevented: "₹8,420",
  orders: "1,284",
  prepTime: "11m 20s",
  gstCollected: "₹18,940",
  hubs: ["Gurugram", "Noida", "South Delhi", "Cyber City"],
  brands: ["BurgerForge", "TacoMatrix", "WingProtocol", "GreenBowl"],
} as const;

export function PainPointMatrix() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {PAIN_POINT_PILLARS.map((pillar) => (
        <li
          key={pillar.id}
          className="group flex flex-col rounded-xl border border-white/[0.06] bg-[#0e0e11] p-5 transition-colors hover:border-white/[0.12] hover:bg-[#151519]"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-md border border-white/[0.08] bg-[#151519] text-zinc-300">
              <GuideIcon name={pillar.icon} className="h-4 w-4" />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              {pillar.kicker}
            </span>
          </div>
          <h3 className="mt-4 text-base font-semibold tracking-tight text-zinc-100">
            {pillar.title}
          </h3>
          <p className="mt-2 text-sm leading-6 text-zinc-400">{pillar.body}</p>
          <ul className="mt-4 space-y-1.5 border-t border-white/[0.06] pt-3">
            {pillar.proof.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs leading-5 text-zinc-400"
              >
                <GuideIcon
                  name="check"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300/80"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export function LifecycleStrip() {
  return (
    <ol className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {LIFECYCLE_STEPS.map((step, index) => (
        <li
          key={step.id}
          className="relative rounded-lg border border-white/[0.06] bg-[#0e0e11] p-3.5"
        >
          <div className="flex items-center justify-between">
            <GuideIcon name={step.icon} className="h-4 w-4 text-zinc-400" />
            <span className="font-mono text-[10px] text-zinc-600 tabular-nums">
              0{index + 1}
            </span>
          </div>
          <p className="mt-3 text-xs font-semibold text-zinc-100">
            {step.label}
          </p>
          <p className="mt-1 text-[11px] leading-4 text-zinc-500">
            {step.detail}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function OwnerTelemetryPreview() {
  const bars = [34, 46, 39, 58, 52, 67, 61, 78, 72, 88, 81, 96];
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e11]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
        <span className="flex items-center gap-2 text-[11px] font-medium text-zinc-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Overview · All hubs
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
          en-IN · ₹ INR
        </span>
      </div>

      <div className="grid grid-cols-2 divide-x divide-white/[0.06] border-b border-white/[0.06] sm:grid-cols-4">
        {[
          { label: "Net revenue", value: HERO_TELEMETRY.revenue },
          { label: "Loss prevented", value: HERO_TELEMETRY.lossPrevented },
          { label: "Orders", value: HERO_TELEMETRY.orders },
          { label: "GST collected", value: HERO_TELEMETRY.gstCollected },
        ].map((metric) => (
          <div key={metric.label} className="px-3.5 py-3">
            <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
              {metric.label}
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-100 tabular-nums">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      <div className="px-4 py-3">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-zinc-500">
          <span>Hourly order rhythm</span>
          <span className="tabular-nums">Avg prep {HERO_TELEMETRY.prepTime}</span>
        </div>
        <div className="mt-2.5 flex h-16 items-end gap-1">
          {bars.map((height, index) => (
            <span
              key={index}
              style={{ height: `${height}%` }}
              className={`flex-1 rounded-sm ${
                index > 8 ? "bg-zinc-200/80" : "bg-zinc-600/70"
              }`}
            />
          ))}
        </div>
      </div>

      <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
        {[
          {
            id: "#DK-1042",
            brand: "BurgerForge · K1",
            state: "Cooking now",
            tone: "text-amber-200",
            amount: "₹486",
          },
          {
            id: "#DK-1043",
            brand: "TacoMatrix · K2",
            state: "Ready for rider",
            tone: "text-emerald-200",
            amount: "₹612",
          },
          {
            id: "#DK-1044",
            brand: "GreenBowl · K3",
            state: "Picked up",
            tone: "text-sky-200",
            amount: "₹398",
          },
        ].map((row) => (
          <li
            key={row.id}
            className="flex items-center justify-between gap-3 px-4 py-2.5 text-[11px]"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="font-mono text-zinc-400 tabular-nums">
                {row.id}
              </span>
              <span className="truncate text-zinc-300">{row.brand}</span>
            </span>
            <span className="flex shrink-0 items-center gap-3">
              <span className={`font-medium ${row.tone}`}>{row.state}</span>
              <span className="font-mono text-zinc-200 tabular-nums">
                {row.amount}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
