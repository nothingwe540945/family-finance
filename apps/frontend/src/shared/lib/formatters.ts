const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

export function formatMoney(value: string): string {
  const money = Number(value);

  return moneyFormatter.format(money);
}

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}

const dayFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  timeZone: "UTC",
});

export function formatDay(value: string): string {
  return dayFormatter.format(new Date(value));
}

const monthFormatter = new Intl.DateTimeFormat("ru-RU", {
  month: "short",
  timeZone: "UTC",
});

export function formatMonthShort(value: string): string {
  return monthFormatter.format(new Date(value)).replace(/\.$/, "");
}
