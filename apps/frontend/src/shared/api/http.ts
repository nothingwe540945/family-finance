import { getAccessToken, setAccessToken } from "./tokenStore";

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  headers?: HeadersInit;
};

const base = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/+$/, "");

let refreshPromise: Promise<string> | null = null;

export class ApiError extends Error {
  status: number;
  details?: string[];

  constructor(message: string, code: number, reasons?: string[]) {
    super(message);
    this.name = "ApiError";
    this.status = code;
    this.details = reasons;
  }
}

export async function performFetch<T>(
  path: string,
  options: RequestOptions | undefined,
  canRefresh: boolean,
): Promise<T> {
  const url = `${base}${path}`;
  const headers = new Headers(options?.headers);

  let requestBody: string | undefined;

  if (options?.body !== undefined) {
    requestBody = JSON.stringify(options.body);
    headers.set("Content-Type", "application/json");
  }

  const useAuth = options?.auth !== false;
  let token: string | null = null;

  if (useAuth) {
    token = getAccessToken();

    if (token !== null) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let response: Response;

  try {
    response = await fetch(url, {
      method: options?.method ?? "GET",
      headers,
      body: requestBody,
      credentials: "include",
    });
  } catch {
    throw new ApiError("Нет связи с сервером. Попробуйте ещё раз.", 0);
  }

  if (response.status === 401 && canRefresh && useAuth && token !== null) {
    await refreshAccessToken();
    return performFetch<T>(path, options, false);
  }

  if (!response.ok) {
    const text = await response.text();

    let message = `Ошибка запроса (${response.status})`;
    let details: string[] | undefined;

    if (text !== "") {
      try {
        const data: unknown = JSON.parse(text);

        if (typeof data === "object" && data !== null && "message" in data) {
          const raw = data.message;

          if (typeof raw === "string") {
            message = raw;
          }

          if (Array.isArray(raw)) {
            details = raw.map((item) => String(item));

            message = "Проверьте правильность заполнения полей.";
          }
        }
      } catch {}
      throw new ApiError(message, response.status, details);
    }

    throw new ApiError(`Ошибка запроса (${response.status})`, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (text === "") {
    return undefined as T;
  }

  try {
    const parsed: unknown = JSON.parse(text);
    return parsed as T;
  } catch {
    return text as T;
  }
}

export async function requestRefresh(): Promise<string> {
  try {
    const data = await apiFetch<{ accessToken: string }>("/auth/refresh", {
      method: "POST",
      auth: false,
    });

    setAccessToken(data.accessToken);

    return data.accessToken;
  } catch (error) {
    setAccessToken(null);
    throw error;
  }
}

export function refreshAccessToken(): Promise<string> {
  if (refreshPromise !== null) {
    return refreshPromise;
  }
  refreshPromise = requestRefresh().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

export function apiFetch<T>(
  path: string,
  options?: RequestOptions,
): Promise<T> {
  return performFetch<T>(path, options, true);
}
