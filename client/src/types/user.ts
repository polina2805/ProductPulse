export type UserStatus = "active" | "inactive";

export type UserPlan = "Free" | "Pro" | "Enterprise";

export interface User {
  id: number;
  name: string;
  email: string;
  country: string;
  plan: UserPlan;
  status: UserStatus;
  joined: string;
}
