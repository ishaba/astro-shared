export type ContactMethod = "telegram" | "whatsapp" | "phone" | "email";

export type ApiStatus = "success" | "error";

export interface FormValidationError {
  field: string;
  message: string;
}
