import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// Server-side passcode validation. The plaintext secret is intentionally NOT
// shipped to the client bundle (production keeps it here too). Access is tracked
// via an httpOnly cookie; the client only ever sees the boolean access map.
//
// Gate "/2026" reveals the TikTok project. Code defaults to "2026", overridable
// via env PASSCODE_2026.

const GATE = "/2026";
const COOKIE = "pc_2026";

function expectedCode(): string {
  return process.env.PASSCODE_2026 ?? "2026";
}

function readAccess(value: string | undefined): Record<string, boolean> {
  return { [GATE]: value === "1" };
}

// GET — current access snapshot read from the httpOnly cookie.
export async function GET() {
  const store = await cookies();
  const access = readAccess(store.get(COOKIE)?.value);
  return NextResponse.json(access, {
    headers: { "Cache-Control": "no-store" },
  });
}

type PostBody = {
  scope?: string;
  code?: string;
  action?: string;
};

// POST — { scope, code } to unlock, or { action: "logout" } to clear.
export async function POST(request: Request) {
  let body: PostBody;
  try {
    body = (await request.json()) as PostBody;
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  const store = await cookies();

  if (body.action === "logout") {
    store.delete(COOKIE);
    return NextResponse.json({ ok: true, access: { [GATE]: false } });
  }

  if (body.scope !== GATE) {
    return NextResponse.json(
      { ok: false, error: "unknown_scope", access: readAccess(store.get(COOKIE)?.value) },
      { status: 400 },
    );
  }

  const code = (body.code ?? "").trim();
  if (code !== expectedCode()) {
    return NextResponse.json(
      { ok: false, error: "invalid_code", access: readAccess(store.get(COOKIE)?.value) },
      { status: 401 },
    );
  }

  store.set(COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });

  return NextResponse.json({ ok: true, access: { [GATE]: true } });
}
