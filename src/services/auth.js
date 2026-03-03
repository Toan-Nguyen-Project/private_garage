import db from "../db/db.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";
import crypto from "crypto";

// Hash password
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha512")
    .toString("hex");
  return `${salt}:${hash}`;
}

// Verify password
export function verifyPassword(password, storedHash) {
  const [salt, hash] = storedHash.split(":");

  const verify = crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha512")
    .toString("hex");

  return crypto.timingSafeEqual(
    Buffer.from(hash, "hex"),
    Buffer.from(verify, "hex"),
  );
}

export async function login(username, password) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, username));

  if (!user) {
    throw new Error("Tài khoản không tồn tại");
  }

  if (!verifyPassword(password, user.password)) {
    throw new Error("Sai mật khẩu");
  }

  return {
    id: user.id,
    username: user.username,
    role: user.role,
  };
}

export async function getUserById(userId) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, Number(userId)));

  console.log("User from DB:", user);

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    role: user.role,
  };
}
