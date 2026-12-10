import crypto from "node:crypto";
import { cookies } from "next/headers";
import { ensureSchema, getPool, isDatabaseConfigured } from "@/lib/db";
import { sendLoginCodeEmail } from "@/lib/email";
import type { OrderRecord } from "@/lib/orders-store";

export const SESSION_COOKIE_NAME = "veni_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export interface SavedAddress {
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  cpf: string | null;
  whatsapp: string | null;
  address: SavedAddress | null;
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim(),
  );
}

export async function requestEmailLoginCode(rawEmail: string): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new Error("Banco de dados não configurado.");
  }
  await ensureSchema();
  const pool = getPool();
  const email = normalizeEmail(rawEmail);

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = sha256(`${email}:${code}`);
  const expiresAt = new Date(Date.now() + CODE_TTL_MS).toISOString();

  await pool.query(
    `INSERT INTO auth_codes (email, code_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [email, codeHash, expiresAt],
  );

  await sendLoginCodeEmail(email, code);
}

export async function verifyEmailLoginCode(
  rawEmail: string,
  rawCode: string,
): Promise<UserProfile | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchema();
  const pool = getPool();
  const email = normalizeEmail(rawEmail);
  const code = rawCode.replace(/\D/g, "");
  if (code.length !== 6) return null;

  const res = await pool.query<{
    id: number;
    code_hash: string;
    attempts: number;
  }>(
    `SELECT id, code_hash, attempts
     FROM auth_codes
     WHERE email = $1 AND used_at IS NULL AND expires_at > NOW()
     ORDER BY created_at DESC
     LIMIT 1`,
    [email],
  );

  const row = res.rows[0];
  if (!row || row.attempts >= 5) return null;

  const expected = Buffer.from(row.code_hash, "hex");
  const actual = Buffer.from(sha256(`${email}:${code}`), "hex");
  const matches =
    expected.length === actual.length && crypto.timingSafeEqual(expected, actual);

  if (!matches) {
    await pool.query(
      "UPDATE auth_codes SET attempts = attempts + 1 WHERE id = $1",
      [row.id],
    );
    return null;
  }

  await pool.query("UPDATE auth_codes SET used_at = NOW() WHERE id = $1", [
    row.id,
  ]);

  const user = await upsertUserByEmail(email);
  await createSessionForUser(user.id);
  return user;
}

export async function upsertUserByEmail(
  rawEmail: string,
  extras?: { name?: string | null; googleSub?: string | null },
): Promise<UserProfile> {
  await ensureSchema();
  const pool = getPool();
  const email = normalizeEmail(rawEmail);
  const id = `usr_${crypto.randomBytes(12).toString("hex")}`;

  const res = await pool.query<{
    id: string;
    email: string;
    name: string | null;
    cpf: string | null;
    whatsapp: string | null;
    address: SavedAddress | null;
  }>(
    `INSERT INTO users (id, email, name, google_sub)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE SET
       name = COALESCE(users.name, EXCLUDED.name),
       google_sub = COALESCE(users.google_sub, EXCLUDED.google_sub),
       updated_at = NOW()
     RETURNING id, email, name, cpf, whatsapp, address`,
    [id, email, extras?.name ?? null, extras?.googleSub ?? null],
  );

  return res.rows[0];
}

export async function createSessionForUser(userId: string): Promise<void> {
  await ensureSchema();
  const pool = getPool();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await pool.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [tokenHash, userId, expiresAt.toISOString()],
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken && isDatabaseConfigured()) {
    await ensureSchema();
    const pool = getPool();
    await pool.query("DELETE FROM sessions WHERE token_hash = $1", [
      sha256(rawToken),
    ]);
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  if (!isDatabaseConfigured()) return null;
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  await ensureSchema();
  const pool = getPool();
  const res = await pool.query<UserProfile>(
    `SELECT u.id, u.email, u.name, u.cpf, u.whatsapp, u.address
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [sha256(rawToken)],
  );

  return res.rows[0] ?? null;
}

export async function updateUserProfile(
  userId: string,
  input: {
    name?: string | null;
    cpf?: string | null;
    whatsapp?: string | null;
    address?: SavedAddress | null;
  },
): Promise<UserProfile | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchema();
  const pool = getPool();
  const res = await pool.query<UserProfile>(
    `UPDATE users
     SET name = $2,
         cpf = $3,
         whatsapp = $4,
         address = $5::jsonb,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, email, name, cpf, whatsapp, address`,
    [
      userId,
      input.name?.trim() || null,
      input.cpf?.replace(/\D/g, "") || null,
      input.whatsapp?.replace(/\D/g, "") || null,
      input.address ? JSON.stringify(input.address) : null,
    ],
  );
  return res.rows[0] ?? null;
}

export async function getOrdersForEmail(email: string): Promise<OrderRecord[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchema();
  const pool = getPool();
  const res = await pool.query<{ payload: OrderRecord }>(
    `SELECT payload
     FROM orders
     WHERE LOWER(payload->'customer'->>'email') = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [normalizeEmail(email)],
  );
  return res.rows.map((r) => r.payload);
}
