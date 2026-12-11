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

  if (!verifyPassword(password, user.passwordHash)) {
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

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    role: user.role,
  };
}

export async function changePassword(userId, currentPassword, newPassword) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, Number(userId)));

  if (!user) {
    throw new Error("Người dùng không tồn tại");
  }

  if (newPassword === currentPassword) {
    throw new Error("Mật khẩu mới không được trùng mật khẩu cũ");
  }

  const isValid = verifyPassword(currentPassword, user.passwordHash);

  if (!isValid) {
    throw new Error("Mật khẩu hiện tại không đúng");
  }

  const newHash = hashPassword(newPassword);

  await db
    .update(users)
    .set({
      passwordHash: newHash,
    })
    .where(eq(users.id, Number(userId)));

  return true;
}

export const DEFAULT_ADMIN = {
  username: "admin",
  password: "123456",
};

export async function ensureDefaultAdmin() {
  const [existing] = await db.select({ id: users.id }).from(users).limit(1);

  if (existing) return false;

  await db.insert(users).values({
    username: DEFAULT_ADMIN.username,
    passwordHash: hashPassword(DEFAULT_ADMIN.password),
    fullName: "Quản trị viên",
    role: "admin",
  });

  return true;
}
