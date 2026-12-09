import { readFileSync } from "fs";
import path from "path";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDb } from "@/lib/db-client";
import {
  getBrandKitchens,
  getBrands,
  getKitchens,
  getStoreSnapshot,
  resetStore,
} from "@/lib/store";
import { POST as onboardingHandler } from "@/app/api/onboarding/route";
import { GET as systemHandler } from "@/app/api/system/route";
import {
  HERO_TELEMETRY,
  LifecycleStrip,
  OwnerTelemetryPreview,
  PAIN_POINT_PILLARS,
  PainPointMatrix,
} from "@/components/LandingSections";
import {
  PITCH_TOUR_DISMISSED_KEY,
  PITCH_TOUR_STEPS,
} from "@/components/PitchWalkthroughBar";

function makeRequest(
  url: string,
  options: { method?: string; body?: unknown } = {},
): NextRequest {
  const headers = new Headers();
  if (options.body !== undefined) {
    headers.set("content-type", "application/json");
  }
  return new NextRequest(url, {
    method: options.method || "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

const VALID_PAYLOAD = {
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

describe("Sprint 6 — Pilot Onboarding API, Landing Page & Guided Pitch Tour", () => {
  const savedEnv = {
    NODE_ENV: process.env.NODE_ENV,
    DEMO_SANDBOX_MODE: process.env.DEMO_SANDBOX_MODE,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };

  beforeEach(async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "test";
    process.env.DEMO_SANDBOX_MODE = "true";
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    await resetStore();
  });

  afterEach(() => {
    (process.env as Record<string, string | undefined>).NODE_ENV =
      savedEnv.NODE_ENV;
    if (savedEnv.DEMO_SANDBOX_MODE === undefined) {
      delete process.env.DEMO_SANDBOX_MODE;
    } else {
      process.env.DEMO_SANDBOX_MODE = savedEnv.DEMO_SANDBOX_MODE;
    }
    if (savedEnv.NEXT_PUBLIC_SUPABASE_URL === undefined) {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    } else {
      process.env.NEXT_PUBLIC_SUPABASE_URL = savedEnv.NEXT_PUBLIC_SUPABASE_URL;
    }
    if (savedEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY === undefined) {
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    } else {
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY =
        savedEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    }
    if (savedEnv.SUPABASE_SERVICE_ROLE_KEY === undefined) {
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    } else {
      process.env.SUPABASE_SERVICE_ROLE_KEY = savedEnv.SUPABASE_SERVICE_ROLE_KEY;
    }
  });

  afterAll(async () => {
    await closeDb();
  });

  it("1. Rejects onboarding payloads that omit required business, hub or owner fields", async () => {
    const res = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: { organizationName: "SpiceRoute" },
      }),
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(String(body.error)).toContain("Missing required onboarding fields");
    expect(body.fields).toEqual(
      expect.arrayContaining([
        "kitchenName",
        "kitchenCode",
        "city",
        "brandName",
        "ownerName",
      ]),
    );

    const kitchens = await getKitchens();
    expect(kitchens.some((kitchen) => kitchen.id === "K5")).toBe(false);
  });

  it("2. Validates GSTIN, state code and channel enums before writing", async () => {
    const badGstin = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: { ...VALID_PAYLOAD, gstin: "NOT-A-GSTIN" },
      }),
    );
    expect(badGstin.status).toBe(400);
    expect((await badGstin.json()).fields).toContain("gstin");

    const badState = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: { ...VALID_PAYLOAD, stateCode: "99" },
      }),
    );
    expect(badState.status).toBe(400);
    expect((await badState.json()).fields).toContain("stateCode");

    const badChannel = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: { ...VALID_PAYLOAD, channels: ["Swiggy", "Telegram"] },
      }),
    );
    expect(badChannel.status).toBe(400);
    expect((await badChannel.json()).fields).toContain("channels");
  });

  it("3. Provisions a kitchen hub, virtual brand, brand-kitchen link, owner and ONBOARDING_COMPLETED activity", async () => {
    const res = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: VALID_PAYLOAD,
      }),
    );
    expect(res.status).toBe(201);
    const body = await res.json();

    expect(body.ok).toBe(true);
    expect(body.idempotentReplay).toBe(false);
    expect(body.kitchen).toMatchObject({
      id: "K5",
      name: "Indiranagar Cloud Hub",
      stateCode: "29",
    });
    expect(body.brand.id).toBe("SpiceRouteBiryaniCo");
    expect(body.brand.cuisine).toBe("Hyderabadi Dum Biryani");
    expect(body.brandKitchen).toEqual({
      brandId: "SpiceRouteBiryaniCo",
      kitchenId: "K5",
      active: true,
    });
    expect(body.owner.role).toBe("OWNER");
    expect(body.owner.employeeCode).toBe("OWNER-K5");
    expect(body.channels).toEqual(["Swiggy", "Zomato", "Direct Web"]);
    expect(body.activityId).toBeTruthy();
    expect(body.nextHref).toBe("/owner");

    const [kitchens, brands, brandKitchens, snapshot] = await Promise.all([
      getKitchens(),
      getBrands(),
      getBrandKitchens(),
      getStoreSnapshot(),
    ]);

    const kitchen = kitchens.find((row) => row.id === "K5");
    expect(kitchen).toBeTruthy();
    expect(kitchen?.organizationId).toBe("ORG-001");
    expect(kitchen?.timezone).toBe("Asia/Kolkata");

    const brand = brands.find(
      (row) => String(row.id) === "SpiceRouteBiryaniCo",
    );
    expect(brand?.name).toBe("SpiceRoute Biryani Co.");
    expect(brand?.active).toBe(true);

    expect(
      brandKitchens.some(
        (row) =>
          String(row.brandId) === "SpiceRouteBiryaniCo" &&
          row.kitchenId === "K5" &&
          row.active,
      ),
    ).toBe(true);

    expect(
      snapshot.activities.some(
        (activity) =>
          activity.type === "ONBOARDING_COMPLETED" &&
          activity.kitchenId === "K5" &&
          activity.severity === "success",
      ),
    ).toBe(true);

    // Baseline per-kitchen ingredient stock is seeded so the hub is usable now
    expect(snapshot.inventory.some((row) => row.kitchenId === "K5")).toBe(true);
  });

  it("4. Surfaces the provisioned hub through GET /api/system for the owner", async () => {
    const created = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: VALID_PAYLOAD,
      }),
    );
    expect(created.status).toBe(201);

    const systemRes = await systemHandler(
      makeRequest("http://localhost:3000/api/system"),
    );
    expect(systemRes.status).toBe(200);
    const system = await systemRes.json();

    expect(
      (system.kitchens as { id: string }[]).some(
        (kitchen) => kitchen.id === "K5",
      ),
    ).toBe(true);
    expect(
      (system.brands as { id: string }[]).some(
        (brand) => brand.id === "SpiceRouteBiryaniCo",
      ),
    ).toBe(true);
    expect(
      (system.brandKitchens as { brandId: string; kitchenId: string }[]).some(
        (link) =>
          link.brandId === "SpiceRouteBiryaniCo" && link.kitchenId === "K5",
      ),
    ).toBe(true);
  });

  it("5. Is idempotent — re-running setup updates instead of duplicating the hub and brand", async () => {
    const first = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: VALID_PAYLOAD,
      }),
    );
    expect(first.status).toBe(201);

    const second = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: { ...VALID_PAYLOAD, kitchenName: "Indiranagar Cloud Hub 2" },
      }),
    );
    expect(second.status).toBe(200);
    const replay = await second.json();
    expect(replay.idempotentReplay).toBe(true);
    expect(replay.kitchen.name).toBe("Indiranagar Cloud Hub 2");

    const [kitchens, brandKitchens, snapshot] = await Promise.all([
      getKitchens(),
      getBrandKitchens(),
      getStoreSnapshot(),
    ]);
    expect(kitchens.filter((row) => row.id === "K5")).toHaveLength(1);
    expect(
      brandKitchens.filter(
        (row) =>
          String(row.brandId) === "SpiceRouteBiryaniCo" &&
          row.kitchenId === "K5",
      ),
    ).toHaveLength(1);
    expect(
      snapshot.employees.filter(
        (employee) => employee.employeeCode === "OWNER-K5",
      ),
    ).toHaveLength(1);
  });

  it("6. Rejects unauthenticated onboarding when DEMO_SANDBOX_MODE is disabled", async () => {
    process.env.DEMO_SANDBOX_MODE = "false";

    const res = await onboardingHandler(
      makeRequest("http://localhost:3000/api/onboarding", {
        method: "POST",
        body: VALID_PAYLOAD,
      }),
    );
    expect([401, 403]).toContain(res.status);

    const kitchens = await getKitchens();
    expect(kitchens.some((kitchen) => kitchen.id === "K5")).toBe(false);
  });

  it("7. Renders the public landing page CTAs and 4-pillar / lifecycle marketing sections", async () => {
    const landingSource = readFileSync(
      path.resolve(__dirname, "../app/page.tsx"),
      "utf8",
    );

    expect(landingSource).toContain(
      "One Operating System for Multi-Brand Cloud Kitchens.",
    );
    expect(landingSource).toContain("Launch Live Kitchen Demo");
    expect(landingSource).toContain("Launch Live Demo");
    expect(landingSource).toContain("Set Up Your Kitchen (2 Mins)");
    expect(landingSource).toContain('href="/onboarding"');
    expect(landingSource).toContain("Sign In");
    expect(landingSource).toContain("OwnerTelemetryPreview");
    expect(HERO_TELEMETRY.revenue).toBe("₹1,24,500");
    expect(landingSource).toContain("Export Tally CSV");
    expect(landingSource).toContain("Export Zoho CSV");
    expect(landingSource).toContain("996331");

    expect(PAIN_POINT_PILLARS).toHaveLength(4);
    const pillarMarkup = renderToStaticMarkup(PainPointMatrix());
    expect(pillarMarkup).toContain("Multi-brand &amp; multi-hub control");
    expect(pillarMarkup).toContain("Indian GST");
    expect(pillarMarkup).toContain("80mm KOTs");

    const lifecycleMarkup = renderToStaticMarkup(LifecycleStrip());
    expect(lifecycleMarkup).toContain("Order Intake");
    expect(lifecycleMarkup).toContain("Stock Deduction");
    expect(lifecycleMarkup).toContain("Courier Dispatch");
    expect(lifecycleMarkup).toContain("GST &amp; Profit");

    const telemetryMarkup = renderToStaticMarkup(OwnerTelemetryPreview());
    expect(telemetryMarkup).toContain("₹1,24,500");
    expect(telemetryMarkup).toContain("₹8,420");
    expect(telemetryMarkup).toContain("BurgerForge");
    expect(telemetryMarkup).toContain("tabular-nums");
  });

  it("8. Exposes the 4-step guided pitch tour contract with persisted local state", () => {
    expect(PITCH_TOUR_STEPS.map((step) => step.href)).toEqual([
      "/live-orders?action=inject",
      "/cook",
      "/dispatch",
      "/invoices",
    ]);
    expect(PITCH_TOUR_STEPS.map((step) => step.step)).toEqual([1, 2, 3, 4]);
    expect(PITCH_TOUR_DISMISSED_KEY).toBe("darkit:pitch-tour-dismissed");

    const shellSource = readFileSync(
      path.resolve(__dirname, "../components/AppShell.tsx"),
      "utf8",
    );
    expect(shellSource).toContain("PitchWalkthroughBar");
    expect(shellSource).toContain("Kitchen Setup");

    const onboardingPageSource = readFileSync(
      path.resolve(__dirname, "../app/onboarding/page.tsx"),
      "utf8",
    );
    expect(onboardingPageSource).toContain("Save & Open My Command Center");
    expect(onboardingPageSource).toContain("/api/onboarding");
  });
});
