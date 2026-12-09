import type { CheckInState } from "@/lib/types";

export interface CheckInActionState {
  state: CheckInState | "IDLE";
  value?: string;
  message?: string;
  registration?: {
    fullName: string;
    registrationNumber: string;
    company: string;
    checkedInAt: string | null;
  };
  checkedInAt?: string;
  operator?: string;
}

export const initialCheckInState: CheckInActionState = { state: "IDLE" };
