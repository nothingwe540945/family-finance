import { formatMoney } from "@/shared/lib/formatters";
import type { SavingsGoal } from "../types";

type SavingsCardProps = {
  total: string;
  reserve: string;
  goals: SavingsGoal[];
};

function progressPercent(saved: string, target: string): number {
  const savedNumber = Number(saved);
  const targetNumber = Number(target);

  const percent =
    targetNumber <= 0
      ? 0
      : Math.min(100, Math.max(0, (savedNumber / targetNumber) * 100));

  return percent;
}

export function SavingsCard({ total, reserve, goals }: SavingsCardProps) {
  return (
    <section
      aria-labelledby="savings-title"
      className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2
            id="savings-title"
            className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground"
          >
            Накопления
          </h2>
          <p className="text-xs text-muted-foreground">Цели и общий резерв</p>
        </div>
        <span className="font-display text-sm font-semibold whitespace-nowrap text-foreground">
          {formatMoney(total)}
        </span>
      </div>
      {goals.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-card/60 px-4 py-5 text-center text-sm text-muted-foreground">
          Целей пока нет
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {goals.map((goal) => {
            const percent = progressPercent(goal.saved, goal.targetAmount);
            return (
              <li key={goal.id} className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium wrap-break-word text-foreground">
                    {goal.name}
                  </span>
                  <span className="text-xs whitespace-nowrap text-muted-foreground">
                    {formatMoney(goal.saved)} / {formatMoney(goal.targetAmount)}
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2"
                  role="progressbar"
                  aria-label={`Прогресс цели «${goal.name}»`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(percent)}
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex items-baseline justify-between gap-3 border-t border-border pt-4">
        <span className="text-sm font-medium text-foreground">
          Общий резерв
        </span>
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatMoney(reserve)} без цели
        </span>
      </div>
    </section>
  );
}
