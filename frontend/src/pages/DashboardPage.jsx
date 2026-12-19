import { useState } from "react";
import Icon from "../components/Icon.jsx";
import {
  formatCurrency,
  formatDisplayDate,
  getCategoryDetails,
  greeting,
  monthKey,
  sumBy,
} from "../lib/finance.js";
import { formatLocalDate } from "../date.js";

// Home tab (#/dashboard): balance card, quick add, transaction history.

const QUICK_ADD = ["Food", "Transport", "Bills", "Shopping", "Salary"];
const PREVIEW_COUNT = 6;

export function HexIcon({ name, size = 18, className = "" }) {
  return (
    <span className={`hex-icon hex ${className}`} aria-hidden="true">
      <span className="hex">
        <Icon name={name} size={size} />
      </span>
    </span>
  );
}

export function TransactionRow({ transaction, onClick }) {
  const details = getCategoryDetails(transaction.category);
  const isIncome = transaction.type === "income";
  const body = (
    <>
      <HexIcon name={details.icon} />
      <span className="tx-main">
        <strong>{transaction.description}</strong>
        <small>
          {formatDisplayDate(transaction.date)} · {transaction.category}
        </small>
      </span>
      <strong className={`amt ${isIncome ? "in" : "out"}`}>
        {isIncome ? "+" : "−"}
        {formatCurrency(transaction.amount)}
      </strong>
    </>
  );

  if (!onClick) {
    return <div className="tx">{body}</div>;
  }

  return (
    <button
      className="tx"
      type="button"
      onClick={() => onClick(transaction)}
      aria-label={`${transaction.description}, ${isIncome ? "income" : "expense"} ${formatCurrency(
        transaction.amount
      )}, ${formatDisplayDate(transaction.date)}. Tap to edit.`}
    >
      {body}
    </button>
  );
}

export default function DashboardPage({
  currentUser,
  transactions,
  loading,
  monthlyBudget,
  onQuickAdd,
  onEdit,
  onOpenBudget,
  onOpenAccount,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showAll, setShowAll] = useState(false);

  const balance = sumBy(transactions, "income") - sumBy(transactions, "expense");
  const thisMonth = monthKey(formatLocalDate());
  const monthTransactions = transactions.filter((transaction) => monthKey(transaction.date) === thisMonth);
  const monthIncome = sumBy(monthTransactions, "income");
  const monthSpent = sumBy(monthTransactions, "expense");
  const budgetUsed = monthlyBudget > 0 ? (monthSpent / monthlyBudget) * 100 : 0;
  const monthName = new Date().toLocaleDateString("en-GB", { month: "long" });

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filtered = transactions
    .filter((transaction) => {
      const matchesType = filterType === "all" || transaction.type === filterType;
      const matchesSearch =
        !normalizedSearch ||
        transaction.description?.toLowerCase().includes(normalizedSearch) ||
        transaction.category?.toLowerCase().includes(normalizedSearch);
      return matchesType && matchesSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  const visible = showAll ? filtered : filtered.slice(0, PREVIEW_COUNT);
  const budgetAlert = monthlyBudget > 0 && budgetUsed >= 80;

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="page home-page">
      <header className="topbar">
        <button className="icon-button" type="button" onClick={onOpenAccount} aria-label="Account and settings">
          <Icon name="menu" size={22} />
        </button>
        <button
          className="icon-button"
          type="button"
          onClick={onOpenBudget}
          aria-label={budgetAlert ? "Budget alert: open monthly budget" : "Open monthly budget"}
        >
          <Icon name="bell" size={22} />
          {budgetAlert && <span className="dot" aria-hidden="true" />}
        </button>
      </header>

      <div className="home-cols">
      <div className="home-left">
      <section className="hello" aria-labelledby="hello-title">
        <span className="avatar-hex hex" aria-hidden="true">
          <span className="hex">{(currentUser?.username || "?").slice(0, 1).toUpperCase()}</span>
        </span>
        <h1 id="hello-title" className="display">
          {greeting()}, {currentUser?.username}
        </h1>
        <span className="muted small hello-date">{today}</span>
      </section>

      <section className="balance-card holo" aria-label="Balance">
        <span className="balance-label">Total balance</span>
        <strong className="balance-figure display">{loading ? "…" : formatCurrency(balance)}</strong>
        <div className="balance-split">
          <div>
            <span className="mini-hex hex" aria-hidden="true">
              <Icon name="income" size={14} />
            </span>
            <span>Income · {monthName}</span>
            <b>{formatCurrency(monthIncome)}</b>
          </div>
          <div>
            <span className="mini-hex hex" aria-hidden="true">
              <Icon name="expense" size={14} />
            </span>
            <span>Expenses · {monthName}</span>
            <b>{formatCurrency(monthSpent)}</b>
          </div>
        </div>

        {monthlyBudget > 0 ? (
          <button className="budget-line" type="button" onClick={onOpenBudget}>
            <span className="budget-line-top">
              <span>{budgetUsed > 100 ? "Over budget" : `${monthName} budget`}</span>
              <span>
                {formatCurrency(monthSpent)} / {formatCurrency(monthlyBudget)}
              </span>
            </span>
            <span
              className={`budget-track${budgetUsed > 100 ? " over" : ""}`}
              role="progressbar"
              aria-label="Monthly budget used"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={Math.round(Math.min(budgetUsed, 100))}
            >
              <span style={{ width: `${Math.min(budgetUsed, 100)}%` }} />
            </span>
          </button>
        ) : (
          <button className="set-budget" type="button" onClick={onOpenBudget}>
            Set a monthly budget
          </button>
        )}
      </section>

      <section aria-labelledby="quick-title">
        <div className="sec-head">
          <h2 id="quick-title" className="display">
            Quick add
          </h2>
        </div>
        <div className="quick-row">
          <button className="quick-item" type="button" onClick={() => onQuickAdd()}>
            <HexIcon name="plus" size={20} className="add" />
            New
          </button>
          {QUICK_ADD.map((name) => (
            <button key={name} className="quick-item" type="button" onClick={() => onQuickAdd(name)}>
              <HexIcon name={getCategoryDetails(name).icon} size={18} />
              {name}
            </button>
          ))}
        </div>
      </section>

      </div>

      <section className="home-history" aria-labelledby="history-title">
        <div className="sec-head">
          <h2 id="history-title" className="display">
            Transaction history
          </h2>
          {filtered.length > PREVIEW_COUNT && (
            <button className="link-button" type="button" onClick={() => setShowAll((value) => !value)}>
              {showAll ? "Show less" : "See all"}
            </button>
          )}
        </div>

        <div className="search">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search transactions"
            aria-label="Search transactions"
          />
        </div>

        <div className="segs small" role="radiogroup" aria-label="Show">
          {[
            ["all", "All"],
            ["expense", "Expenses"],
            ["income", "Income"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={filterType === value}
              className={`seg${filterType === value ? " on" : ""}`}
              onClick={() => setFilterType(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="empty" role="status">
            Loading your transactions...
          </p>
        ) : filtered.length === 0 ? (
          <div className="empty" role="status">
            <strong>{transactions.length === 0 ? "No transactions yet" : "Nothing matches"}</strong>
            <span className="muted small">
              {transactions.length === 0
                ? "Tap + to add your first income or expense."
                : "Try another search or filter."}
            </span>
          </div>
        ) : (
          <ul className="tx-list">
            {visible.map((transaction) => (
              <li key={transaction.id}>
                <TransactionRow transaction={transaction} onClick={onEdit} />
              </li>
            ))}
          </ul>
        )}

        {!loading && filtered.length > 0 && (
          <p className="muted small center">
            {showAll || filtered.length <= PREVIEW_COUNT
              ? `${filtered.length} shown`
              : `${PREVIEW_COUNT} of ${filtered.length} shown`}
          </p>
        )}
      </section>
      </div>
    </div>
  );
}
