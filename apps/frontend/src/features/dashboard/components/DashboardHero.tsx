import { formatDate, formatMoney } from "@/shared/lib/formatters";

export type DashboardHeroProps = {
  freeMoney: string;
  balance: string;
  reserved: string;
  periodEnd: string | null;
};

function daysUntil(iso: string) {
  const target = new Date(iso);
  const targetUtc = Date.UTC(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    target.getUTCDate(),
  );
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );

  const daysUntilIncome = Math.max(
    0,
    Math.round((targetUtc - todayUtc) / 86_400_000),
  );

  return daysUntilIncome;
}

export function DashboardHero({
  freeMoney,
  balance,
  reserved,
  periodEnd,
}: DashboardHeroProps) {
  const daysUntilIncome = periodEnd === null ? null : daysUntil(periodEnd);

  return (
    <section
      aria-labelledby="free-money-title"
      className="relative overflow-hidden rounded-xl border border-primary/25 bg-card p-6 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-primary/10 blur-3xl"
      ></div>
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="flex min-w-0 flex-col gap-3">
          <h2
            id="free-money-title"
            className="flex items-center gap-2 text-xs font-medium tracking-[0.01em] text-muted-foreground"
          >
            <span className="block size-1.5 rounded-full bg-primary"></span>
            Свободные деньги
          </h2>
          <p className="font-display text-4xl leading-none font-bold tracking-[-0.045em] wrap-break-word text-primary sm:text-5xl lg:text-6xl">
            {formatMoney(freeMoney)}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Баланс{" "}
            <b className="font-semibold text-foreground">
              {formatMoney(balance)}
            </b>{" "}
            − резерв{" "}
            <b className="font-semibold text-foreground">
              {formatMoney(reserved)}
            </b>
          </p>
        </div>
        {periodEnd === null ? (
          <p className="max-w-44 text-sm text-muted-foreground">
            Дата следующего дохода не указана
          </p>
        ) : (
          <div className="flex items-center gap-4">
            <div className="grid size-32 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/8 text-center sm:size-36">
              <div>
                <strong className="block font-display text-4xl leading-none font-bold tracking-[-0.04em] text-foreground">
                  {daysUntilIncome}
                </strong>
                <span className="mt-1.5 block text-[11px] text-muted-foreground">
                  дн. до дохода
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                Следующий доход
              </span>
              <time
                dateTime={periodEnd}
                className="font-display text-base font-semibold text-foreground"
              >
                {formatDate(periodEnd)}
              </time>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
