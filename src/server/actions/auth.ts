"use server";

import bcrypt from "bcryptjs";
import { registerSchema } from "@/lib/validation";
import { db } from "@/server/db";

export type RegisterState = { ok: boolean; error?: "invalid" | "exists"; email?: string };

export async function registerUser(
  _prev: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { email, password, name } = parsed.data;
  const exists = await db.user.findUnique({ where: { email } });
  if (exists) return { ok: false, error: "exists" };
  await db.user.create({ data: { email, name, passwordHash: await bcrypt.hash(password, 10) } });
  return { ok: true, email };
}
