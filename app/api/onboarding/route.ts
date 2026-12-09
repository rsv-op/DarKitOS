import { NextRequest, NextResponse } from "next/server";
import type { OrderChannel } from "@/lib/db";
import { requireAuthenticatedEmployee } from "@/lib/domain/auth-service";
import { hasPermission } from "@/lib/domain/permission-service";
import { provisionPilotWorkspace } from "@/lib/store";

const GSTIN_PATTERN =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^(?:\+91)?[6-9][0-9]{9}$/;

const ALLOWED_STATE_CODES = new Set(["06", "09", "07", "27", "29"]);

const ALLOWED_CHANNELS: OrderChannel[] = [
  "Swiggy",
  "Zomato",
  "Direct Web",
  "DoorDash",
  "UberEats",
  "GrubHub",
];

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Self-serve pilot onboarding.
 *
 * Guarded by `DEMO_SANDBOX_MODE` (sandbox default owner) or an authenticated
 * employee holding `OWNER_VIEW`. All writes flow through the canonical
 * `provisionPilotWorkspace` store helper so PostgreSQL and the in-memory
 * fallback behave identically.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuthenticatedEmployee(request);
    if (!auth.ok) return auth.response;

    const actor = auth.employee;
    if (!hasPermission(actor, "OWNER_VIEW")) {
      return NextResponse.json(
        {
          error: "Forbidden: Requires OWNER_VIEW permission to onboard a pilot",
          reason: "FORBIDDEN",
        },
        { status: 403 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload", fields: [] },
        { status: 400 },
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid onboarding payload", fields: [] },
        { status: 400 },
      );
    }

    const payload = body as Record<string, unknown>;
    const organizationName = asText(payload.organizationName);
    const kitchenName = asText(payload.kitchenName);
    const kitchenCode = asText(payload.kitchenCode);
    const city = asText(payload.city);
    const brandName = asText(payload.brandName);
    const cuisine = asText(payload.cuisine);
    const ownerName = asText(payload.ownerName);
    const ownerEmail = asText(payload.ownerEmail).toLowerCase();
    const ownerPhone = asText(payload.ownerPhone).replace(/[\s-]/g, "");
    const gstin = asText(payload.gstin).toUpperCase();
    const fssaiLicense = asText(payload.fssaiLicense);
    const stateCode = asText(payload.stateCode) || "06";

    const fields: string[] = [];
    if (!organizationName) fields.push("organizationName");
    if (!kitchenName) fields.push("kitchenName");
    if (!kitchenCode) fields.push("kitchenCode");
    if (!city) fields.push("city");
    if (!brandName) fields.push("brandName");
    if (!ownerName) fields.push("ownerName");
    if (!ownerEmail && !ownerPhone) fields.push("ownerEmail");

    if (fields.length > 0) {
      return NextResponse.json(
        {
          error: `Missing required onboarding fields: ${fields.join(", ")}`,
          fields,
        },
        { status: 400 },
      );
    }

    if (ownerEmail && !EMAIL_PATTERN.test(ownerEmail)) {
      return NextResponse.json(
        { error: "Enter a valid work email address", fields: ["ownerEmail"] },
        { status: 400 },
      );
    }

    if (ownerPhone && !PHONE_PATTERN.test(ownerPhone)) {
      return NextResponse.json(
        {
          error: "Enter a valid Indian mobile number (+91 XXXXX XXXXX)",
          fields: ["ownerPhone"],
        },
        { status: 400 },
      );
    }

    if (gstin && !GSTIN_PATTERN.test(gstin)) {
      return NextResponse.json(
        {
          error: "GSTIN must match the 15-character Indian format (22AAAAA0000A1Z5)",
          fields: ["gstin"],
        },
        { status: 400 },
      );
    }

    if (!ALLOWED_STATE_CODES.has(stateCode)) {
      return NextResponse.json(
        {
          error: "Unsupported place-of-supply state code",
          fields: ["stateCode"],
        },
        { status: 400 },
      );
    }

    const rawChannels = Array.isArray(payload.channels) ? payload.channels : [];
    const channels = rawChannels
      .map((channel) => asText(channel))
      .filter((channel): channel is OrderChannel =>
        ALLOWED_CHANNELS.includes(channel as OrderChannel),
      );
    if (rawChannels.length > 0 && channels.length !== rawChannels.length) {
      return NextResponse.json(
        {
          error: `Delivery channels must be one of: ${ALLOWED_CHANNELS.join(", ")}`,
          fields: ["channels"],
        },
        { status: 400 },
      );
    }

    const result = await provisionPilotWorkspace({
      organizationId: actor.organizationId,
      organizationName,
      gstin: gstin || undefined,
      fssaiLicense: fssaiLicense || undefined,
      stateCode,
      kitchenName,
      kitchenCode,
      city,
      brandName,
      cuisine: cuisine || undefined,
      channels: channels.length > 0 ? channels : undefined,
      ownerName,
      ownerEmail: ownerEmail || undefined,
      ownerPhone: ownerPhone || undefined,
      actor: `${actor.name} (${actor.employeeCode})`,
    });

    return NextResponse.json(
      {
        ok: true,
        idempotentReplay: result.idempotentReplay,
        organization: {
          id: result.organization.id,
          name: result.organization.name,
          gstin: result.organization.gstin,
          stateCode: result.kitchen.stateCode,
        },
        kitchen: {
          id: result.kitchen.id,
          name: result.kitchen.name,
          code: result.kitchen.code,
          location: result.kitchen.location,
          stateCode: result.kitchen.stateCode,
        },
        brand: {
          id: result.brand.id,
          name: result.brand.name,
          code: result.brand.code,
          cuisine: result.brand.cuisine,
        },
        brandKitchen: result.brandKitchen,
        owner: {
          id: result.ownerEmployee.id,
          employeeCode: result.ownerEmployee.employeeCode,
          name: result.ownerEmployee.name,
          role: result.ownerEmployee.role,
        },
        channels: result.channels,
        activityId: result.activity.id,
        nextHref: "/owner",
      },
      { status: result.idempotentReplay ? 200 : 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to provision workspace";
    console.error("POST /api/onboarding failed:", error);
    return NextResponse.json(
      { error: message, fields: [] },
      { status: 400 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    endpoint: "/api/onboarding",
    method: "POST",
    requires: "DEMO_SANDBOX_MODE=true or an authenticated OWNER_VIEW employee",
    requiredFields: [
      "organizationName",
      "kitchenName",
      "kitchenCode",
      "city",
      "brandName",
      "ownerName",
      "ownerEmail | ownerPhone",
    ],
    allowedStateCodes: [...ALLOWED_STATE_CODES],
    allowedChannels: ALLOWED_CHANNELS,
  });
}
