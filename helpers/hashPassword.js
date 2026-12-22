import crypto from "node:crypto";

export function hashPassword(password) {
  const salt = "miSaltPersonalizado";

  // 32 bytes => 64 chars hex, para caber en password_hash VARCHAR(100)
  return crypto
    .pbkdf2Sync(password, salt, 100000, 32, "sha512")
    .toString("hex");
}
