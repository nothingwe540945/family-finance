import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";
import { DashboardHero } from "@/features/dashboard/components/DashboardHero";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import { formatDate, formatMoney } from "@/shared/lib/formatters";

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
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-5">
                <dt className="text-xs leading-normal text-muted-foreground">
                  Доходы за месяц
                </dt>
                <dd className="m-0 font-display text-2xl leading-none font-semibold tracking-[-0.02em] text-foreground">
                  {formatMoney(data.month.income)}
                </dd>
              </div>
              <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-5">
                <dt className="text-xs leading-normal text-muted-foreground">
                  Расходы за месяц
                </dt>
                <dd className="m-0 font-display text-2xl leading-none font-semibold tracking-[-0.02em] text-foreground">
                  {formatMoney(data.month.expense)}
                </dd>
              </div>
              <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-5">
                <dt className="text-xs leading-normal text-muted-foreground">
                  Накопления
                </dt>
                <dd className="m-0 font-display text-2xl leading-none font-semibold tracking-[-0.02em] text-foreground">
                  {formatMoney(data.savings.total)}
                </dd>
              </div>
              <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-5">
                <dt className="text-xs leading-normal text-muted-foreground">
                  Резерв накоплений
                </dt>
                <dd className="m-0 font-display text-2xl leading-none font-semibold tracking-[-0.02em] text-foreground">
                  {formatMoney(data.savings.reserve)}
                </dd>
              </div>
            </dl>

            <section
              aria-labelledby="obligations-title"
              className="flex flex-col gap-3"
            >
              <h3
                id="obligations-title"
                className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground"
              >
                Обязательства
              </h3>
              {data.obligations.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border bg-card/60 px-5 py-8 text-center text-sm text-muted-foreground">
                  Нет предстоящих обязательств
                </p>
              ) : (
                <ul className="m-0 flex list-none flex-col divide-y divide-border overflow-hidden rounded-lg border border-border bg-card p-0">
                  {data.obligations.map((item) => (
                    <li
                      key={item.id}
                      className="grid gap-x-4 gap-y-1 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"
                    >
                      <p className="font-medium wrap-break-word text-foreground">
                        {item.name}
                      </p>
                      <time
                        dateTime={item.dueDate}
                        className="text-xs text-muted-foreground sm:text-right"
                      >
                        {formatDate(item.dueDate)}
                      </time>
                      <p className="font-display text-base font-semibold tracking-[-0.02em] whitespace-nowrap text-foreground">
                        {formatMoney(item.remaining)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

export default DashboardPage;
