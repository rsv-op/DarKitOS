"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import GuideIcon from "@/components/GuideIcon";

const STATE_OPTIONS = [
  { code: "06", label: "Haryana - 06" },
  { code: "09", label: "Uttar Pradesh - 09" },
  { code: "07", label: "Delhi - 07" },
  { code: "27", label: "Maharashtra - 27" },
  { code: "29", label: "Karnataka - 29" },
];

const CHANNEL_OPTIONS = ["Swiggy", "Zomato", "Direct Web"] as const;

const STEPS = [
  {
    id: 1,
    label: "Business & Tax",
    detail: "Legal entity, GSTIN and place of supply",
  },
  {
    id: 2,
    label: "Kitchen & Brand",
    detail: "First hub, virtual brand and channels",
  },
  {
    id: 3,
    label: "Owner Access",
    detail: "Who signs in and opens the command center",
  },
] as const;

interface OnboardingForm {
  organizationName: string;
  gstin: string;
  fssaiLicense: string;
  stateCode: string;
  kitchenName: string;
  kitchenCode: string;
  city: string;
  brandName: string;
  cuisine: string;
  channels: string[];
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
}

const GSTIN_PATTERN =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^(?:\+91)?[6-9][0-9]{9}$/;

const SAMPLE_FORM: OnboardingForm = {
  organizationName: "SpiceRoute Cloud Kitchens Pvt. Ltd.",
  gstin: "29AAAAA0000A1Z5",
  fssaiLicense: "11224334000567",
  stateCode: "29",
  kitchenName: "Indiranagar Cloud Hub",
  kitchenCode: "K5",
  city: "Indiranagar, Bengaluru",
  brandName: "SpiceRoute Biryani Co.",
  cuisine: "Hyderabadi Dum Biryani",
  channels: ["Swiggy", "Zomato", "Direct Web"],
  ownerName: "Aditi Rao",
  ownerEmail: "aditi@spiceroute.in",
  ownerPhone: "+919812345678",
};

const EMPTY_FORM: OnboardingForm = {
  organizationName: "",
  gstin: "",
  fssaiLicense: "",
  stateCode: "06",
  kitchenName: "",
  kitchenCode: "",
  city: "",
  brandName: "",
  cuisine: "",
  channels: ["Swiggy", "Zomato"],
  ownerName: "",
  ownerEmail: "",
  ownerPhone: "",
};

interface ProvisionedResult {
  kitchen: { id: string; name: string; code: string };
  brand: { id: string; name: string };
  organization: { name: string; gstin?: string };
  owner: { name: string; employeeCode: string };
  idempotentReplay: boolean;
  nextHref?: string;
}

const inputClass =
  "h-9 w-full rounded-md border border-white/[0.08] bg-[#151519] px-3 text-xs text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-white/[0.24]";
const labelClass =
  "mb-1 block text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-500";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<OnboardingForm>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ProvisionedResult | null>(null);

  const setField = <K extends keyof OnboardingForm>(
    key: K,
    value: OnboardingForm[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const toggleChannel = (channel: string) => {
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter((item) => item !== channel)
        : [...prev.channels, channel],
    }));
    setError("");
  };

  const stepValid = useMemo(() => {
    if (step === 1) {
      if (!form.organizationName.trim()) {
        return "Organization name is required.";
      }
      if (form.gstin.trim() && !GSTIN_PATTERN.test(form.gstin.trim().toUpperCase())) {
        return "GSTIN must match 22AAAAA0000A1Z5 (15 characters).";
      }
      return "";
    }
    if (step === 2) {
      if (!form.kitchenName.trim()) return "Kitchen hub name is required.";
      if (!form.kitchenCode.trim()) return "Hub code is required (e.g. K5).";
      if (!form.city.trim()) return "City / area is required.";
      if (!form.brandName.trim()) return "Primary brand name is required.";
      if (form.channels.length === 0) {
        return "Pick at least one delivery channel.";
      }
      return "";
    }
    if (!form.ownerName.trim()) return "Owner name is required.";
    if (!form.ownerEmail.trim() && !form.ownerPhone.trim()) {
      return "Add a work email or mobile number for the owner.";
    }
    if (form.ownerEmail.trim() && !EMAIL_PATTERN.test(form.ownerEmail.trim())) {
      return "Enter a valid work email address.";
    }
    if (
      form.ownerPhone.trim() &&
      !PHONE_PATTERN.test(form.ownerPhone.replace(/[\s-]/g, ""))
    ) {
      return "Enter a valid Indian mobile number (+91 XXXXX XXXXX).";
    }
    return "";
  }, [form, step]);

  const goNext = () => {
    if (stepValid) {
      setError(stepValid);
      return;
    }
    setError("");
    setStep((prev) => Math.min(3, prev + 1));
  };

  const goBack = () => {
    setError("");
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    const validation = stepValid;
    if (validation) {
      setError(validation);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationName: form.organizationName.trim(),
          gstin: form.gstin.trim().toUpperCase() || undefined,
          fssaiLicense: form.fssaiLicense.trim() || undefined,
          stateCode: form.stateCode,
          kitchenName: form.kitchenName.trim(),
          kitchenCode: form.kitchenCode.trim(),
          city: form.city.trim(),
          brandName: form.brandName.trim(),
          cuisine: form.cuisine.trim() || undefined,
          channels: form.channels,
          ownerName: form.ownerName.trim(),
          ownerEmail: form.ownerEmail.trim() || undefined,
          ownerPhone: form.ownerPhone.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setError(
            data.error ||
              "Sign in as an owner (or enable Demo Sandbox mode) to provision a workspace.",
          );
        } else {
          setError(data.error || "Unable to provision your workspace.");
        }
        return;
      }
      setResult(data as ProvisionedResult);
      router.push(data.nextHref || "/owner");
    } catch {
      setError("Network error while provisioning your workspace.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-indigo-500/30">
      <header className="border-b border-white/[0.06]">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md border border-white/[0.1] bg-[#151519] text-[11px] font-bold tracking-tighter">
              DK
            </span>
            <span className="text-sm font-semibold tracking-tight">DarKitOS</span>
            <span className="hidden text-[11px] text-zinc-500 sm:inline">
              / Kitchen Setup
            </span>
          </Link>
          <Link
            href="/owner"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#151519] px-3 text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:text-zinc-100"
          >
            Skip to demo workspace
            <GuideIcon name="arrow" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-8 sm:px-6 sm:py-12">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#151519] px-3 py-1.5 text-[11px] font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            2-minute pilot setup
          </p>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Provision your first kitchen hub.
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Three steps: your tax profile, your first hub and virtual brand, then
            who signs in. Your command center opens the moment you save — with
            baseline ingredient stock already seeded for the hub.
          </p>
        </div>

        {/* Step indicator */}
        <ol className="mt-7 grid gap-2 sm:grid-cols-3">
          {STEPS.map((item) => {
            const active = step === item.id;
            const done = step > item.id;
            return (
              <li
                key={item.id}
                className={`rounded-lg border px-3.5 py-2.5 transition-colors ${
                  active
                    ? "border-white/[0.16] bg-[#151519]"
                    : "border-white/[0.06] bg-[#0e0e11]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[11px] font-semibold text-zinc-200">
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-full border text-[10px] tabular-nums ${
                        done
                          ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                          : active
                            ? "border-white/[0.2] bg-[#1d1d22] text-zinc-100"
                            : "border-white/[0.08] text-zinc-500"
                      }`}
                    >
                      {done ? <GuideIcon name="check" className="h-3 w-3" /> : item.id}
                    </span>
                    {item.label}
                  </span>
                </div>
                <p className="mt-1 pl-7 text-[10px] leading-4 text-zinc-500">
                  {item.detail}
                </p>
              </li>
            );
          })}
        </ol>

        {/* Form card */}
        <section className="mt-4 rounded-xl border border-white/[0.08] bg-[#0e0e11]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3">
            <h2 className="text-xs font-semibold text-zinc-100">
              Step {step} of 3 · {STEPS[step - 1].label}
            </h2>
            <button
              type="button"
              onClick={() => {
                setForm(SAMPLE_FORM);
                setError("");
              }}
              className="rounded-md border border-white/[0.08] bg-[#151519] px-2.5 py-1 text-[10px] font-medium text-zinc-400 transition-colors hover:border-white/[0.16] hover:text-zinc-200"
            >
              Load sample pilot data
            </button>
          </div>

          <div className="px-4 py-5">
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="organizationName">
                    Organization name
                  </label>
                  <input
                    id="organizationName"
                    className={inputClass}
                    placeholder="SpiceRoute Cloud Kitchens Pvt. Ltd."
                    value={form.organizationName}
                    onChange={(e) => setField("organizationName", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="gstin">
                    GSTIN (optional)
                  </label>
                  <input
                    id="gstin"
                    className={`${inputClass} font-mono uppercase tabular-nums`}
                    placeholder="22AAAAA0000A1Z5"
                    maxLength={15}
                    value={form.gstin}
                    onChange={(e) => setField("gstin", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="fssaiLicense">
                    FSSAI license (optional)
                  </label>
                  <input
                    id="fssaiLicense"
                    className={`${inputClass} font-mono tabular-nums`}
                    placeholder="11224334000567"
                    maxLength={14}
                    value={form.fssaiLicense}
                    onChange={(e) => setField("fssaiLicense", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <span className={labelClass}>Primary place of supply</span>
                  <div className="flex flex-wrap gap-1.5">
                    {STATE_OPTIONS.map((option) => {
                      const active = form.stateCode === option.code;
                      return (
                        <button
                          key={option.code}
                          type="button"
                          onClick={() => setField("stateCode", option.code)}
                          className={`rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "border-white/[0.2] bg-[#27272e] text-zinc-100"
                              : "border-white/[0.08] bg-[#151519] text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="kitchenName">
                    Kitchen hub name
                  </label>
                  <input
                    id="kitchenName"
                    className={inputClass}
                    placeholder="Indiranagar Cloud Hub"
                    value={form.kitchenName}
                    onChange={(e) => setField("kitchenName", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="kitchenCode">
                    Hub code
                  </label>
                  <input
                    id="kitchenCode"
                    className={`${inputClass} font-mono uppercase tabular-nums`}
                    placeholder="K5"
                    maxLength={16}
                    value={form.kitchenCode}
                    onChange={(e) => setField("kitchenCode", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="city">
                    City / area
                  </label>
                  <input
                    id="city"
                    className={inputClass}
                    placeholder="Indiranagar, Bengaluru"
                    value={form.city}
                    onChange={(e) => setField("city", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="brandName">
                    Primary virtual brand
                  </label>
                  <input
                    id="brandName"
                    className={inputClass}
                    placeholder="SpiceRoute Biryani Co."
                    value={form.brandName}
                    onChange={(e) => setField("brandName", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="cuisine">
                    Cuisine type
                  </label>
                  <input
                    id="cuisine"
                    className={inputClass}
                    placeholder="Hyderabadi Dum Biryani"
                    value={form.cuisine}
                    onChange={(e) => setField("cuisine", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <span className={labelClass}>Active delivery channels</span>
                  <div className="flex flex-wrap gap-1.5">
                    {CHANNEL_OPTIONS.map((channel) => {
                      const active = form.channels.includes(channel);
                      return (
                        <button
                          key={channel}
                          type="button"
                          onClick={() => toggleChannel(channel)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                              : "border-white/[0.08] bg-[#151519] text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          {active && (
                            <GuideIcon name="check" className="h-3 w-3" />
                          )}
                          {channel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="ownerName">
                    Owner / manager name
                  </label>
                  <input
                    id="ownerName"
                    className={inputClass}
                    placeholder="Aditi Rao"
                    value={form.ownerName}
                    onChange={(e) => setField("ownerName", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="ownerEmail">
                    Work email
                  </label>
                  <input
                    id="ownerEmail"
                    className={inputClass}
                    placeholder="aditi@spiceroute.in"
                    value={form.ownerEmail}
                    onChange={(e) => setField("ownerEmail", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="ownerPhone">
                    Mobile number
                  </label>
                  <input
                    id="ownerPhone"
                    className={`${inputClass} font-mono tabular-nums`}
                    placeholder="+919812345678"
                    value={form.ownerPhone}
                    onChange={(e) => setField("ownerPhone", e.target.value)}
                  />
                </div>

                <dl className="sm:col-span-2 divide-y divide-white/[0.06] rounded-lg border border-white/[0.06] bg-[#151519]">
                  {[
                    {
                      label: "Organization",
                      value: form.organizationName || "—",
                    },
                    {
                      label: "Hub",
                      value: form.kitchenName
                        ? `${form.kitchenName} (${form.kitchenCode || "hub"})`
                        : "—",
                    },
                    { label: "Brand", value: form.brandName || "—" },
                    {
                      label: "Channels",
                      value: form.channels.join(" · ") || "—",
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-4 px-3.5 py-2"
                    >
                      <dt className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                        {row.label}
                      </dt>
                      <dd className="truncate text-[11px] font-medium text-zinc-200">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-md border border-rose-500/30 bg-rose-500/[0.08] px-3 py-2 text-[11px] text-rose-200"
              >
                {error}
              </p>
            )}

            {result && (
              <div className="mt-4 rounded-md border border-emerald-400/30 bg-emerald-400/[0.07] px-3.5 py-3 text-[11px] text-emerald-100">
                <p className="font-semibold">
                  {result.idempotentReplay ? "Workspace already provisioned" : "Workspace provisioned"}
                  {" · "}
                  {result.kitchen.name} ({result.kitchen.id})
                </p>
                <p className="mt-1 text-emerald-200/80">
                  {result.brand.name} is live on {result.kitchen.name}. Owner{" "}
                  {result.owner.name} ({result.owner.employeeCode}) opening the
                  command center — add menu items in Brands &amp; Menus to start
                  taking orders for this brand.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-3">
            <button
              type="button"
              onClick={goBack}
              disabled={step === 1 || submitting}
              className="inline-flex h-9 items-center rounded-md border border-white/[0.08] bg-[#151519] px-3.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Back
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex h-9 items-center gap-2 rounded-md bg-zinc-100 px-4 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
              >
                Continue
                <GuideIcon name="arrow" className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="inline-flex h-9 items-center gap-2 rounded-md bg-zinc-100 px-4 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Provisioning…" : "Save & Open My Command Center"}
                <GuideIcon name="arrow" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </section>

        <p className="mt-4 text-[11px] leading-5 text-zinc-500">
          Provisioning is idempotent: re-running setup with the same hub code and
          brand name updates your existing hub instead of duplicating it. Writes
          go through the canonical store in both PostgreSQL and offline fallback
          modes.
        </p>
      </main>
    </div>
  );
}
