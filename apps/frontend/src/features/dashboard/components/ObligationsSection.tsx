import {
  formatDay,
  formatMoney,
  formatMonthShort,
} from "@/shared/lib/formatters";
import type { Obligation } from "../types";

type ObligationsSectionProps = {
  obligations: Obligation[];
};

export function ObligationsSection({ obligations }: ObligationsSectionProps) {
  return (
    <section
      aria-labelledby="obligations-title"
      className="flex flex-col gap-3"
    >
      <h2
        id="obligations-title"
        className="font-display text-lg font-semibold tracking-[-0.02em] text-foreground"
      >
        Обязательства
      </h2>
      {obligations.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-card/60 px-5 py-8 text-center text-sm text-muted-foreground">
          Нет предстоящих обязательств
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border overflow-hidden rounded-lg border border-border bg-card p-0">
          {obligations.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 sm:gap-4"
            >
              <time
                dateTime={item.dueDate}
                className="flex h-12.5 w-12 shrink-0 flex-col items-center justify-center gap-1 rounded-md border border-border bg-surface-2 text-center"
              >
                <span className="block font-display text-[17px] tracking-[-0.02em] leading-none font-semibold text-foreground">
                  {formatDay(item.dueDate)}
                </span>
                <span className="block text-[9.5px] text-soft-foreground leading-none">
                  {formatMonthShort(item.dueDate)}
                </span>
              </time>
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <p className="font-medium wrap-break-word text-foreground">
                  {item.name}
                </p>
                {item.status === "PARTIALLY_PAID" && (
                  <span className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-muted-foreground">
                    Частично оплачен
                  </span>
                )}
              </div>
              <p className="justify-self-end font-display text-base font-semibold tracking-[-0.02em] whitespace-nowrap text-foreground">
                {formatMoney(item.remaining)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
