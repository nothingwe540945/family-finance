import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  login as loginRequest,
  logout as logoutRequest,
  refreshSession,
} from "./api/authApi";
import { decodeJwtPayload } from "./lib/jwt";
import type { JwtPayload, LoginInput } from "./types";

type AuthStatus = "loading" | "authenticated" | "guest";
type AuthContextValue = {
  user: JwtPayload | null;
  status: AuthStatus;
  login(input: LoginInput): Promise<void>;
  logout(): Promise<void>;
};

const AuthProviderContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<JwtPayload | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    async function refresh() {
      try {
        const token = await refreshSession();
        const user = decodeJwtPayload(token);
        setUser(user);
        setStatus("authenticated");
      } catch {
        setUser(null);
        setStatus("guest");
      }
    }

    void refresh();
  }, []);

  async function login(input: LoginInput): Promise<void> {
    const token = await loginRequest(input);
    const user = decodeJwtPayload(token.accessToken);

    setUser(user);
    setStatus("authenticated");
  }

  async function logout(): Promise<void> {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
      setStatus("guest");
    }
  }

  return (
    <AuthProviderContext.Provider value={{ user, status, login, logout }}>
      {children}
    </AuthProviderContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthProviderContext);
  if (value === null) {
    throw new Error("Хук используется вне провайдера");
  }
  return value;
}
