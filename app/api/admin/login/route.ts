import { createHash, timingSafeEqual } from "node:crypto";

function matches(value: unknown, expected: string) {
  if (typeof value !== "string") return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(value), digest(expected));
}

export async function POST(request: Request) {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    return Response.json({ error: "Login admin belum dikonfigurasi." }, { status: 503 });
  }

  const credentials = await request.json().catch(() => null);
  if (!matches(credentials?.username, username) || !matches(credentials?.password, password)) {
    return Response.json({ error: "Username atau password salah." }, { status: 401 });
  }

  return Response.json({ ok: true });
}
