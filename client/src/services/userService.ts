
import { apiRequest } from "./api";
import type { User } from "../types/user";

interface ApiUser {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export async function getUsers(): Promise<User[]> {
  const users = await apiRequest<ApiUser[]>("/users");

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    country: "—",
    plan: "Free",
    status: "active",
    joined: new Date(user.created_at).toLocaleDateString("ru-RU"),
  }));
}
