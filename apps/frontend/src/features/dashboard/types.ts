export type ObligationStatus = "UPCOMING" | "PARTIALLY_PAID";

export type SavingsGoalStatus = "ACTIVE" | "COMPLETED" | "PAUSED" | "CANCELLED";

export type Obligation = {
  id: string;
  name: string;
  dueDate: string;
  status: ObligationStatus;
  categoryId: string | null;
  amount: string;
  paid: string;
  remaining: string;
};

export type SavingsGoal = {
  id: string;
  familyId: string;
  name: string;
  targetAmount: string;
  priority: number;
  targetDate: string | null;
  status: SavingsGoalStatus;
  createdAt: string;
  updatedAt: string;
  saved: string;
};

export type SavingsSummary = {
  total: string;
  reserve: string;
  goals: SavingsGoal[];
};

export type Dashboard = {
  balance: string;
  reserved: string;
  freeMoney: string;
  periodEnd: string | null;
  obligations: Obligation[];
  month: { income: string; expense: string };
  savings: SavingsSummary;
};
