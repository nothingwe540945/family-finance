import { apiFetch, refreshAccessToken } from "@/shared/api/http";
import { setAccessToken } from "@/shared/api/tokenStore";
import type {
  AuthResponse,
  LoginInput,
  RegisterByInvitationInput,
  RegisterByInvitationResponse,
  RegisterInput,
  RegisterResponse,
} from "../types";

export async function login(input: LoginInput): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    auth: false,
    body: input,
  });

  setAccessToken(data.accessToken);

  return data;
}

export async function register(
  input: RegisterInput,
): Promise<RegisterResponse> {
  const data = await apiFetch<RegisterResponse>("/auth/register", {
    method: "POST",
    auth: false,
    body: input,
  });

  return data;
}

export async function registerByInvitation(
  input: RegisterByInvitationInput,
): Promise<RegisterByInvitationResponse> {
  const data = await apiFetch<RegisterByInvitationResponse>(
    "/auth/register-by-invitation",
    {
      method: "POST",
      auth: false,
      body: input,
    },
  );

  return data;
}

export async function logout(): Promise<void> {
  try {
    await apiFetch("/auth/logout", {
      method: "POST",
      auth: false,
    });
  } finally {
    setAccessToken(null);
  }
}

export async function refreshSession(): Promise<string> {
  const accessToken = refreshAccessToken();

  return accessToken;
}
