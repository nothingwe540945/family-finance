export type Role = "ADMIN" | "MEMBER";

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthResponse = {
  accessToken: string;
  tokenType: string;
};

export type RegisterInput = {
  email: string;
  password: string;
  familyName: string;
  timezone: string;
};

export type RegisterResponse = {
  user: { id: string; email: string };
  family: { id: string; name: string };
  role: Role;
};

export type RegisterByInvitationInput = {
  token: string;
  email: string;
  password: string;
};

export type RegisterByInvitationResponse = {
  user: { id: string; email: string };
  familyMember: {
    familyId: string;
    userId: string;
    role: Role;
  };
};

export type JwtPayload = {
  sub: string;
  email: string;
  familyId: string;
  role: Role;
  iat?: number;
  exp?: number;
};
