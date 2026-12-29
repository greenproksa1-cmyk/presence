/** Result shape shared by the chef registration action and its form. */
export interface ChefActionState {
  ok: boolean;
  code?: "invalid" | "duplicate" | "rate_limited" | "captcha" | "system";
  formError?: string;
  fieldErrors?: Record<string, string>;
}

export const initialChefState: ChefActionState = { ok: false };
