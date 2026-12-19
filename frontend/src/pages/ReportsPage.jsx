import { useState } from "react";
import Icon from "../components/Icon.jsx";
import MonthlyChart from "../components/MonthlyChart.jsx";
import { HexIcon, TransactionRow } from "./DashboardPage.jsx";
import {
  formatCurrency,
  formatLocalDateKey,
  getCategoryTotals,
  getDailySeries,
  getMonthlySeries,
} from "../lib/finance.js";

// Stats tab (#/reports): spending or income over a week, month or year.

const PERIODS = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];

export default function ReportsPage({ transactions, loading, onBack, onExport }) {
  const [type, setType] = useState("expense");
  const [period, setPeriod] = useState("week");

  const points =
    period === "week"
      ? getDailySeries(transactions, type, 7)
      : period === "month"
      ? getDailySeries(transactions, type, 30)
      : getMonthlySeries(transactions, type, 12);

  const firstKey = points[0].key;
  const inPeriod = transactions.filter((transaction) => {
    if (transaction.type !== type) return false;
    return period === "year"
      ? transaction.date.slice(0, 7) >= firstKey
      : transaction.date >= firstKey && transaction.date <= formatLocalDateKey();
  });

  const total = inPeriod.reduce((sum, transaction) => sum + Number(transaction.amount), 0);
  const average = total / points.length;
  const noun = type === "expense" ? "Spent" : "Earned";
  const periodName = { week: "this week", month: "last 30 days", year: "last 12 months" }[period];

  const categories = type === "expense" ? getCategoryTotals(inPeriod).filter((item) => item.total > 0) : [];
  const topCategory = categories[0]?.total || 1;
  const biggest = [...inPeriod].sort((a, b) => Number(b.amount) - Number(a.amount)).slice(0, 5);

  return (
    <div className="page stats-page">
      <header className="topbar">
        <button className="icon-button back-button" type="button" onClick={onBack} aria-label="Back to Home">
          <Icon name="back" size={22} />
        </button>
        <h1 className="page-title display">Stats</h1>
        <label className="select-pill">
          <span className="sr-only">Show</span>
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="expense">Expenses</option>
            <option value="income">Income</option>
          </select>
          <Icon name="chevron" size={14} />
        </label>
      </header>

      <div className="segs" role="radiogroup" aria-label="Period">
        {PERIODS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={period === item.id}
            className={`seg${period === item.id ? " on" : ""}`}
            onClick={() => setPeriod(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="empty" role="status">
          Loading...
        </p>
      ) : (
        <MonthlyChart
          key={`${type}-${period}`}
          points={points}
          labelEvery={period === "month" ? 5 : 1}
          title={`${type === "expense" ? "Spending" : "Income"} ${periodName}`}
        />
      )}

      <div className="tiles">
        <div className="tile">
          <small>
            {noun} {periodName}
          </small>
          <b className="display">{formatCurrency(total)}</b>
        </div>
        <div className="tile">
          <small>{period === "year" ? "Monthly average" : "Daily average"}</small>
          <b className="display">{formatCurrency(average)}</b>
        </div>
      </div>

      <div className={`stats-lower${categories.length > 0 ? "" : " single"}`}>
      {categories.length > 0 && (
        <section aria-labelledby="categories-title">
          <div className="sec-head">
            <h2 id="categories-title" className="display">
              By category
            </h2>
          </div>
          <ul className="cat-bars">
            {categories.map((item) => (
              <li key={item.name}>
                <HexIcon name={item.icon} size={16} className="small" />
                <div className="cat-bar-main">
                  <div className="cat-bar-top">
                    <span>{item.name}</span>
                    <b>{formatCurrency(item.total)}</b>
                  </div>
                  <div className="cat-bar-track" aria-hidden="true">
                    <span style={{ width: `${(item.total / topCategory) * 100}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="top-title">
        <div className="sec-head">
          <h2 id="top-title" className="display">
            {type === "expense" ? "Top spending" : "Top income"}
          </h2>
          <button className="link-button" type="button" onClick={onExport} disabled={transactions.length === 0}>
            <Icon name="download" size={16} /> CSV
          </button>
        </div>
        {biggest.length === 0 ? (
          <div className="empty" role="status">
            <strong>Nothing {periodName}</strong>
            <span className="muted small">Try a longer period.</span>
          </div>
        ) : (
          <ul className="tx-list">
            {biggest.map((transaction) => (
              <li key={transaction.id}>
                <TransactionRow transaction={transaction} />
              </li>
            ))}
          </ul>
        )}
      </section>
      </div>
    </div>
  );
}
