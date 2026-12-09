export interface RegistrationActionState {
  ok: boolean;
  fieldErrors?: Record<string, string>;
  formError?: string;
  code?: "duplicate" | "rate_limited" | "captcha" | "system" | "invalid";
}

export const initialRegistrationState: RegistrationActionState = { ok: false };
