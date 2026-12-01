import { NextRequest, NextResponse } from "next/server";

/* =========================================================
   POST /api/contact
   Receives the "Talk to our Experts" form and passes it to
   WordPress, which emails it and saves it under Enquiries.
   Place at: app/api/contact/route.ts
   ========================================================= */

const WORDPRESS_ENQUIRY_URL =
  "https://lightyellow-echidna-411021.hostingersite.com/wp-json/codm/v1/expert-enquiry";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const forwardedFor = request.headers.get("x-forwarded-for") ?? "";
    const clientIp = forwardedFor.split(",")[0]?.trim() ?? "";

    const response = await fetch(WORDPRESS_ENQUIRY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CODM-Client-IP": clientIp,
      },
      body: JSON.stringify({
        name: body?.name ?? "",
        email: body?.email ?? "",
        company: body?.company ?? "",
        message: body?.message ?? "",
        website: body?.website ?? "",
        page: body?.page ?? "",
      }),
      cache: "no-store",
    });

    const text = await response.text();

    let data: { ok?: boolean; error?: string } = {};
    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { ok: false, error: "The form service is unavailable right now." },
        { status: 502 }
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Contact form error:", error);

    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
