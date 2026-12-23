import { NextResponse } from "next/server";
import { DEMO_CREDENTIALS } from "@/data/catalog";

const AUTH_COOKIE_NAME = "swetha_hospitals_session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

function isSecureRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return request.url.startsWith("https://");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const username = (body.username ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    const valid =
      username === DEMO_CREDENTIALS.username.toLowerCase() &&
      password === DEMO_CREDENTIALS.password;

    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(AUTH_COOKIE_NAME, "authenticated", {
      httpOnly: false,
      sameSite: "lax",
      secure: isSecureRequest(request),
      path: "/",
      maxAge: THIRTY_DAYS,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: false,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });
  return res;
}
