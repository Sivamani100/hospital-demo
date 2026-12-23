import { NextResponse } from "next/server";
import { DEMO_CREDENTIALS } from "@/data/catalog";

const AUTH_COOKIE_NAME = "swetha_hospitals_session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

function isSecureRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return request.url.startsWith("https://");
}

function getRedirectBase(request: Request): URL {
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ||
    (request.url.startsWith("https://") ? "https" : "http");
  if (host) {
    return new URL(`${proto}://${host}`);
  }
  return new URL(request.url);
}

function checkCredentials(usernameRaw: string, passwordRaw: string): boolean {
  const username = usernameRaw.trim().toLowerCase();
  const password = passwordRaw.trim();
  return (
    username === DEMO_CREDENTIALS.username.toLowerCase() &&
    password === DEMO_CREDENTIALS.password
  );
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") || "";
  const isFormSubmit =
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data");

  try {
    let username = "";
    let password = "";

    if (isFormSubmit) {
      const form = await request.formData();
      username = String(form.get("username") ?? "");
      password = String(form.get("password") ?? "");
    } else {
      const body = (await request.json()) as {
        username?: string;
        password?: string;
      };
      username = String(body.username ?? "");
      password = String(body.password ?? "");
    }

    const valid = checkCredentials(username, password);

    if (!valid) {
      if (isFormSubmit) {
        const target = new URL("/?error=invalid", getRedirectBase(request));
        return NextResponse.redirect(target, 303);
      }
      return NextResponse.json(
        { ok: false, error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const res = isFormSubmit
      ? NextResponse.redirect(new URL("/", getRedirectBase(request)), 303)
      : NextResponse.json({ ok: true });

    res.cookies.set(AUTH_COOKIE_NAME, "authenticated", {
      httpOnly: false,
      sameSite: "lax",
      secure: isSecureRequest(request),
      path: "/",
      maxAge: THIRTY_DAYS,
    });
    return res;
  } catch {
    if (isFormSubmit) {
      const target = new URL("/?error=invalid", getRedirectBase(request));
      return NextResponse.redirect(target, 303);
    }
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
