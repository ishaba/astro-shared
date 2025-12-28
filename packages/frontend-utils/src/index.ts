/**
 * API configuration constants
 *
 * NOTE: Projects should override PRODUCTION URL in their own api-constants.ts
 * Example:
 * ```typescript
 * import { API_CONSTANTS as shared } from "@astro-shared/frontend-utils";
 * export const API_CONSTANTS = {
 *   ...shared,
 *   URLS: { ...shared.URLS, PRODUCTION: "https://your-domain.com" }
 * };
 * ```
 */
export const API_CONSTANTS = {
  URLS: {
    DEV_API: "http://localhost:8085",
    PRODUCTION: "https://your-domain.com",
  },
  ENDPOINTS: {
    SUBMIT_FORM: "/api/submit-form.php",
    IMAGES: "/api/images.php",
  },
} as const;

export interface ContactFormData {
  name: string;
  contactMethod: "telegram" | "whatsapp" | "phone" | "email";
  contactDetails: string;
  message: string;
  program?: string;
  pageUrl?: string;
  utmTags?: Record<string, string>;
}

export interface ApiResponse {
  status: "success" | "error";
  message: string;
  messageId?: number | string;
  errors?: string[];
  development_mode?: boolean;
}

export type { ContactMethod, ApiStatus, FormValidationError } from "./types";
