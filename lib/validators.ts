import { z } from "zod";
import { passwordError } from "./password";
import { PROVINCES } from "./constants";

export const pkPhone = z
  .string()
  .trim()
  .refine((v) => /^(\+92|0092|92|0)3\d{9}$/.test(v.replace(/[\s-]/g, "")), "Enter a valid mobile number, e.g. 0300 1234567");

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name").max(100),
  phone: pkPhone,
  email: z.string().trim().email("Enter a valid email address"),
  province: z.enum(PROVINCES, { message: "Select your province" }),
  city: z.string().trim().min(2, "Enter your city").max(80),
  address: z.string().trim().min(10, "Please enter your complete address (house, street, area)").max(500),
  postalCode: z.string().trim().regex(/^\d{5}$/, "Postal code must be 5 digits").or(z.literal("")).optional(),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["cod", "safepay"]),
  saveAddress: z.boolean().optional(),
});
export type CheckoutValues = z.infer<typeof checkoutSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name").max(100),
    email: z.string().trim().email("Enter a valid email address"),
    phone: pkPhone.or(z.literal("")).optional(),
    password: z.string().min(1, "Create a password"),
    confirm: z.string().min(1, "Type your password again"),
  })
  .superRefine((v, ctx) => {
    const err = passwordError(v.password, { email: v.email, name: v.name });
    if (err) ctx.addIssue({ code: "custom", path: ["password"], message: err });
    if (v.password !== v.confirm) ctx.addIssue({ code: "custom", path: ["confirm"], message: "Passwords do not match" });
  });

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(3, "Enter the recipient's name").max(100),
  phone: pkPhone,
  province: z.enum(PROVINCES, { message: "Select a province" }),
  city: z.string().trim().min(2, "Enter a city").max(80),
  address: z.string().trim().min(10, "Enter the complete address").max(500),
  postalCode: z.string().trim().regex(/^\d{5}$/, "5 digits").or(z.literal("")).optional(),
  isDefault: z.boolean().optional(),
});
export type AddressValues = z.infer<typeof addressSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(1, "Create a new password"),
    confirm: z.string().min(1, "Type your new password again"),
  })
  .superRefine((v, ctx) => {
    const err = passwordError(v.newPassword);
    if (err) ctx.addIssue({ code: "custom", path: ["newPassword"], message: err });
    else if (v.newPassword === v.currentPassword)
      ctx.addIssue({ code: "custom", path: ["newPassword"], message: "Choose a password different from your current one" });
    if (v.newPassword !== v.confirm) ctx.addIssue({ code: "custom", path: ["confirm"], message: "Passwords do not match" });
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(1, "Create a new password"),
    confirm: z.string().min(1, "Type your new password again"),
  })
  .superRefine((v, ctx) => {
    const err = passwordError(v.password);
    if (err) ctx.addIssue({ code: "custom", path: ["password"], message: err });
    if (v.password !== v.confirm) ctx.addIssue({ code: "custom", path: ["confirm"], message: "Passwords do not match" });
  });
