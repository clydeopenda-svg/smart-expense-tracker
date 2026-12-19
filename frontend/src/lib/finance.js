// Shared money helpers: categories, formatting and the numbers the
// Dashboard and Reports pages derive from the transaction list.

export const categories = [
  { name: "Food", icon: "food" },
  { name: "Transport", icon: "transport" },
  { name: "Bills", icon: "bills" },
  { name: "Shopping", icon: "shopping" },
  { name: "Entertainment", icon: "entertainment" },
  { name: "Health", icon: "health" },
  { name: "Education", icon: "education" },
  { name: "Other", icon: "other" },
];

// Salary is offered as an income category on top of the spending ones.
export const formCategories = [...categories, { name: "Salary", icon: "salary" }];

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

export function formatCurrency(value) {
  return currencyFormatter.format(Number(value) || 0);
}

// Short form for chart axes: Ksh 12.5K, Ksh 1.2M.
export function formatCompact(value) {
  const number = Number(value) || 0;
  const abs = Math.abs(number);
  if (abs >= 1_000_000) return `${(number / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (abs >= 1_000) return `${(number / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.round(number));
}

export function getCategoryDetails(categoryName) {
  return (
    formCategories.find((item) => item.name === categoryName) || {
      name: categoryName,
      icon: "other",
    }
  );
}

export function monthKey(dateString) {
  return dateString ? dateString.slice(0, 7) : "";
}

export function sumBy(transactions, type) {
  return transactions
    .filter((transaction) => transaction.type === type)
    .reduce((total, transaction) => total + Number(transaction.amount), 0);
}

// Last `count` calendar months, oldest first, including empty months so the
// chart keeps an even rhythm.
export function getMonthlyTotals(transactions, count, today = new Date()) {
  const months = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      key,
      label: date.toLocaleString("en-US", { month: "short" }),
      longLabel: date.toLocaleString("en-US", { month: "long", year: "numeric" }),
      income: 0,
      expense: 0,
    });
  }

  const byKey = new Map(months.map((month) => [month.key, month]));
  for (const transaction of transactions) {
    const month = byKey.get(monthKey(transaction.date));
    if (month && (transaction.type === "income" || transaction.type === "expense")) {
      month[transaction.type] += Number(transaction.amount);
    }
  }
  return months;
}

export function getCategoryTotals(transactions) {
  const totals = categories.map((item) => ({
    ...item,
    total: transactions
      .filter(
        (transaction) =>
          transaction.type === "expense" && transaction.category === item.name
      )
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0),
  }));
  return totals.sort((a, b) => b.total - a.total);
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function formatDisplayDate(dateString) {
  if (!dateString) return "";
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function toKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

// Daily totals for the last `days` days (oldest first) for one type.
export function getDailySeries(transactions, type, days, today = new Date()) {
  const points = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    points.push({
      key: toKey(date),
      label:
        days <= 7
          ? date.toLocaleDateString("en-GB", { weekday: "short" })
          : String(date.getDate()),
      longLabel: date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
      value: 0,
    });
  }
  const byKey = new Map(points.map((point) => [point.key, point]));
  for (const transaction of transactions) {
    if (transaction.type !== type) continue;
    const point = byKey.get(transaction.date);
    if (point) point.value += Number(transaction.amount);
  }
  return points;
}

// Monthly totals for the last `count` months (oldest first) for one type.
export function getMonthlySeries(transactions, type, count, today = new Date()) {
  return getMonthlyTotals(transactions, count, today).map((month) => ({
    key: month.key,
    label: month.label,
    longLabel: month.longLabel,
    value: month[type],
  }));
}

export function formatLocalDateKey(date = new Date()) {
  return toKey(date);
}
