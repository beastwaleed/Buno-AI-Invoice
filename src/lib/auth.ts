import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

const SESSION_COOKIE_NAME = "buno_session_id";
const SECRET = process.env.SESSION_SECRET || "dev-insecure-session-secret-change-me";

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function encodeSession(userId: string): string {
  return `${userId}.${sign(`session:${userId}`)}`;
}

function decodeSession(value: string): string | null {
  const idx = value.lastIndexOf(".");
  if (idx <= 0) return null;
  const userId = value.slice(0, idx);
  const sig = value.slice(idx + 1);
  if (!userId || !sig) return null;
  return safeEqual(sig, sign(`session:${userId}`)) ? userId : null;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

export async function setSessionCookie(userId: string) {
  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, encodeSession(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = cookies();
  try {
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
    });
    cookieStore.delete({
      name: SESSION_COOKIE_NAME,
      path: "/",
    });
  } catch {
    // Fallback if delete options not supported in older runtimes
    cookieStore.delete(SESSION_COOKIE_NAME);
  }
}

export async function getCurrentUser() {
  const cookieStore = cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const sessionUserId = raw ? decodeSession(raw) : null;

  if (sessionUserId) {
    const user = await prisma.user.findUnique({
      where: { id: sessionUserId },
      include: {
        profile: true,
        settings: true,
      },
    });
    if (user) {
      if (user.disabled) return null;
      // Keep lastActiveAt fresh for admin tracking.
      return user;
    }
  }

  return null;
}

/**
 * Password reset tokens are signed with SESSION_SECRET.
 * They expire after 30 minutes and stop working after the password changes.
 */
export function createResetToken(
  userId: string,
  passwordHash: string,
  ttlMinutes: number = 30
): string {
  const exp = Math.floor(Date.now() / 1000) + ttlMinutes * 60;
  const sig = sign(`reset:${userId}:${exp}:${passwordHash.slice(-16)}`);
  return `${userId}.${exp}.${sig}`;
}

export function verifyResetToken(
  token: string,
  userId: string,
  passwordHash: string
): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [tokenUserId, expRaw, sig] = parts;
  if (tokenUserId !== userId) return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = sign(`reset:${userId}:${exp}:${passwordHash.slice(-16)}`);
  return safeEqual(sig, expected);
}

export function isAdminUser(user: { role?: string | null; email?: string | null } | null): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (user.email && adminEmails.includes(user.email.toLowerCase())) return true;
  return false;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || !isAdminUser(user)) {
    return null;
  }
  return user;
}
