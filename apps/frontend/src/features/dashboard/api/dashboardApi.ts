import { apiFetch } from "@/shared/api/http";
import type { Dashboard } from "../types";

export function getDashboard(): Promise<Dashboard> {
  return apiFetch<Dashboard>("/dashboard");
}
