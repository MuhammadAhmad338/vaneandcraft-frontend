/**
 * Password policy for new passwords. Mirrors backend/src/validators/password.js,
 * which enforces the same rules on the server: keep the two in step.
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

const COMMON = new Set([
  "password1!", "password@1", "password@123", "password123!", "p@ssw0rd", "p@ssword1", "passw0rd!",
  "qwerty@123", "qwerty123!", "welcome@123", "welcome1!", "admin@123", "admin123!", "abc@1234",
  "abcd@1234", "pakistan@123", "pakistan1!", "pakistan@1947", "iloveyou1!", "letmein1!", "changeme1!",
  "test@1234", "user@1234", "aa123456!", "asdf@1234", "zxcv@1234", "123456aa!", "q1w2e3r4!",
]);

export const passwordRules: { label: string; test: (p: string) => boolean }[] = [
  { label: `At least ${PASSWORD_MIN} characters`, test: (p) => p.length >= PASSWORD_MIN },
  { label: "An uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "A lowercase letter", test: (p) => /[a-z]/.test(p) },
  { label: "A number", test: (p) => /\d/.test(p) },
  { label: "A symbol, such as ! @ # $", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

/** Problems beyond the checklist: common passwords, or containing the email or name. */
export function extraPasswordProblems(password: string, ctx: { email?: string; name?: string } = {}) {
  const out: string[] = [];
  const lower = password.toLowerCase();
  if (COMMON.has(lower)) out.push("This password is too common. Choose something less predictable.");
  const local = ctx.email?.split("@")[0]?.toLowerCase();
  if (local && local.length >= 4 && lower.includes(local)) out.push("Don't include your email address in your password.");
  const first = ctx.name?.trim().split(/\s+/)[0]?.toLowerCase();
  if (first && first.length >= 4 && lower.includes(first)) out.push("Don't include your name in your password.");
  return out;
}

/** A single message for a form error, or null when the password is acceptable. */
export function passwordError(password: string, ctx?: { email?: string; name?: string }) {
  if (password.length > PASSWORD_MAX) return `At most ${PASSWORD_MAX} characters`;
  if (passwordRules.some((r) => !r.test(password))) return "Password doesn't meet all the requirements below";
  return extraPasswordProblems(password, ctx)[0] ?? null;
}
