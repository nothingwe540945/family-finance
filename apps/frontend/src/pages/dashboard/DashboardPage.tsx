import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";
import { DashboardHero } from "@/features/dashboard/components/DashboardHero";
import { MonthCard } from "@/features/dashboard/components/MonthCard";
import { ObligationsSection } from "@/features/dashboard/components/ObligationsSection";
import { SavingsCard } from "@/features/dashboard/components/SavingsCard";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";

function DashboardPage() {
  const { user, logout } = useAuth();

  const { status, data } = useDashboard();

  return (
    <main className="min-h-dvh bg-background px-4 py-6 text-foreground sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-border pb-6">
          <div className="flex flex-col gap-2">
            {user?.email && (
              <div className="w-fit rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                {user.email}
              </div>
            )}
            <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
              Family Finance
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Главная страница семейных финансов
            </p>
          </div>

          <Button
            onClick={() => void logout()}
            variant="outline"
            size="sm"
            className="border-border bg-card/60 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
          >
            Выйти
          </Button>
        </header>

        {status === "pending" ? (
          <p className="rounded-lg border border-border bg-card px-5 py-4 text-sm text-muted-foreground">
            Загрузка...
          </p>
        ) : status === "error" ? (
          <p className="rounded-lg border border-destructive/25 bg-destructive-soft px-5 py-4 text-sm text-destructive">
            Не удалось загрузить данные
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            <DashboardHero
              freeMoney={data.freeMoney}
              balance={data.balance}
              reserved={data.reserved}
              periodEnd={data.periodEnd}
            />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              <ObligationsSection obligations={data.obligations} />
              <div className="flex min-w-0 flex-col gap-6">
                <MonthCard
                  income={data.month.income}
                  expense={data.month.expense}
                />
                <SavingsCard
                  total={data.savings.total}
                  reserve={data.savings.reserve}
                  goals={data.savings.goals}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default DashboardPage;
