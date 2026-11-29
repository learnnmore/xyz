import crypto from "crypto";

const SECRET_KEY = process.env.PAYROLL_ENCRYPT_SECRET;

const IV_LENGTH = 16;

let key = Buffer.alloc(32);
const secretBuffer = Buffer.from(SECRET_KEY, "utf-8");

if (secretBuffer.length >= 32) {
  key = secretBuffer.slice(0, 32);
} else {
  secretBuffer.copy(key);
}

export const encryptData = (data) => {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(JSON.stringify(data), "utf8", "hex");
  encrypted += cipher.final("hex");

  return iv.toString("hex") + ":" + encrypted;
};

export const decryptData = (encryptedString) => {
  const [ivHex, encryptedData] = encryptedString.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return JSON.parse(decrypted);
};
