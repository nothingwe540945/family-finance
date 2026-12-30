import { formatMoney } from "@/shared/lib/formatters";

type MonthCardProps = {
  income: string;
  expense: string;
};

export function MonthCard({ income, expense }: MonthCardProps) {
  const incomeNumber = Number(income);
  const expenseNumber = Number(expense);

  const remaining = incomeNumber - expenseNumber;

  const expensePercent =
    incomeNumber <= 0
      ? 0
      : Math.min(100, Math.max(0, (expenseNumber / incomeNumber) * 100));

  return (
    <section
      aria-labelledby="month-title"
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <h2
        id="month-title"
        className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground"
      >
        Доходы и расходы
      </h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="block size-1.5 rounded-full bg-primary"></span>
            Доходы
          </span>
          <p className="font-display text-xl leading-none font-semibold tracking-[-0.02em] wrap-break-word sm:text-2xl text-primary">
            {formatMoney(income)}
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="block size-1.5 rounded-full bg-destructive"></span>
            Расходы
          </span>
          <p className="font-display text-xl leading-none font-semibold tracking-[-0.02em] wrap-break-word sm:text-2xl text-foreground">
            {formatMoney(expense)}
          </p>
        </div>
      </div>

      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-label="Доля расходов от доходов"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(expensePercent)}
      >
        <div
          className="h-full rounded-full bg-destructive"
          style={{ width: `${expensePercent}%` }}
        ></div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-muted-foreground">
        <span>В этом месяце осталось</span>
        <strong className="font-display text-sm font-semibold text-foreground">
          {formatMoney(remaining.toFixed(2))}
        </strong>
      </div>
    </section>
  );
}
