import { useEffect, useRef, useState } from "react";
import Icon from "./components/Icon.jsx";
import DeleteDialog from "./components/DeleteDialog.jsx";
import BottomSheet from "./components/BottomSheet.jsx";
import TransactionSheet from "./components/TransactionSheet.jsx";
import HomePage from "./pages/HomePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ReportsPage from "./pages/ReportsPage.jsx";
import { formatLocalDate } from "./date.js";
import { formatCurrency } from "./lib/finance.js";

const API_BASE_URL = "/api";
const API_URL = `${API_BASE_URL}/transactions`;
const BUDGET_URL = `${API_BASE_URL}/budget`;
const AUTH_URL = `${API_BASE_URL}/auth`;
const TOKEN_STORAGE_KEY = "smart-expense-token";
const USER_STORAGE_KEY = "smart-expense-user";

// Three pages, addressed by the URL hash so the Vercel deploy needs no
// rewrite rules: #/ (welcome), #/dashboard (Home tab) and #/reports (Stats tab).
const ROUTES = ["/", "/dashboard", "/reports"];

function readRoute() {
  const path = window.location.hash.replace(/^#/, "") || "/";
  return ROUTES.includes(path) ? path : "/";
}

function navigate(path) {
  if (window.location.hash !== `#${path}`) {
    window.location.hash = path;
  }
}

function getErrorMessage(err, fallback) {
  if (err instanceof TypeError) {
    return "Unable to reach the server. Check your connection and try again.";
  }

  // response.json() throws a SyntaxError when the body isn't JSON, for example
  // the empty 500 the Vite dev proxy returns while the backend is down, or a
  // hosting provider's HTML error page. Its message ("Unexpected token '<'...")
  // means nothing to users, so show a plain explanation instead.
  if (err instanceof SyntaxError) {
    return "The server sent an unexpected response. Please try again in a moment.";
  }

  return err.message || fallback;
}

function readStoredUser() {
  try {
    const stored = window.localStorage.getItem(USER_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function App() {
  const [route, setRoute] = useState(readRoute);

  const [authToken, setAuthToken] = useState(() =>
    window.localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [currentUser, setCurrentUser] = useState(readStoredUser);

  const [authMode, setAuthMode] = useState("login");
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [transactions, setTransactions] = useState([]);

  const [type, setType] = useState("expense");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(formatLocalDate);
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const deleteTriggerRef = useRef(null);

  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [budgetInput, setBudgetInput] = useState("");
  const [savingBudget, setSavingBudget] = useState(false);
  const [budgetError, setBudgetError] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Which bottom sheet is open: "transaction", "budget", "account" or null.
  const [sheet, setSheet] = useState(null);

  useEffect(() => {
    function handleHashChange() {
      setRoute(readRoute());
      window.scrollTo({ top: 0 });
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // The app pages need an account: send signed-out visitors to Home.
  useEffect(() => {
    if (!authToken && route !== "/") {
      navigate("/");
    }
  }, [authToken, route]);

  useEffect(() => {
    if (authToken) {
      loadDashboardData();
    }
  }, [authToken]);

  useEffect(() => {
    if (!successMessage) {
      return;
    }
    const timer = window.setTimeout(() => setSuccessMessage(""), 4000);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  function handleLogout() {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
    setAuthToken(null);
    setCurrentUser(null);
    setTransactions([]);
    setMonthlyBudget(0);
    setBudgetInput("");
    resetTransactionForm();
    setSheet(null);
    navigate("/");
  }

  async function authorizedFetch(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${authToken}`,
      },
    });

    if (response.status === 401) {
      handleLogout();
      throw new Error("Your session expired. Please log in again.");
    }

    return response;
  }

  function validateAuthForm() {
    const trimmedUsername = authUsername.trim();

    if (!trimmedUsername) {
      return "Please enter a username.";
    }

    if (authMode === "register") {
      if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
        return "Username must be between 3 and 50 characters.";
      }
      if (!/^[a-zA-Z0-9_.-]+$/.test(trimmedUsername)) {
        return "Username can only contain letters, numbers, dots, underscores and hyphens.";
      }
    }

    if (!authPassword) {
      return "Please enter a password.";
    }

    if (authMode === "register") {
      if (authPassword.length < 8) {
        return "Password must be at least 8 characters.";
      }
      if (authPassword !== authConfirmPassword) {
        return "Passwords do not match.";
      }
    }

    return "";
  }

  function switchAuthMode(mode) {
    setAuthMode(mode);
    setAuthError("");
    setAuthConfirmPassword("");
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthError("");

    const validationError = validateAuthForm();
    if (validationError) {
      setAuthError(validationError);
      return;
    }

    try {
      setAuthSubmitting(true);
      const endpoint = authMode === "login" ? "login" : "register";
      const response = await fetch(`${AUTH_URL}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: authUsername.trim(),
          password: authPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to complete that request.");
      }

      window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));

      setAuthToken(data.token);
      setCurrentUser(data.user);
      setAuthPassword("");
      setAuthConfirmPassword("");
      navigate("/dashboard");
    } catch (err) {
      setAuthError(getErrorMessage(err, "Unable to complete that request."));
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function loadDashboardData() {
    try {
      setLoading(true);
      setError("");
      setLoadFailed(false);

      const [transactionsResponse, budgetResponse] = await Promise.all([
        authorizedFetch(API_URL),
        authorizedFetch(BUDGET_URL),
      ]);

      if (!transactionsResponse.ok) {
        throw new Error("The server couldn't return your transactions. Please try again.");
      }
      if (!budgetResponse.ok) {
        throw new Error("The server couldn't return your budget. Please try again.");
      }

      const transactionsData = await transactionsResponse.json();
      const budgetData = await budgetResponse.json();

      setTransactions(transactionsData);
      setMonthlyBudget(Number(budgetData.amount) || 0);
      setBudgetInput(budgetData.amount ? String(budgetData.amount) : "");
    } catch (err) {
      setError(getErrorMessage(err, "Something went wrong while loading your data."));
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }

  function resetTransactionForm() {
    setType("expense");
    setDescription("");
    setAmount("");
    setCategory("Food");
    setDate(formatLocalDate());
    setEditingId(null);
    setFormError("");
  }

  function openNewTransaction(presetCategory) {
    resetTransactionForm();
    if (presetCategory) {
      setCategory(presetCategory);
      if (presetCategory === "Salary") setType("income");
    }
    setSheet("transaction");
  }

  function closeTransactionSheet() {
    setSheet(null);
    resetTransactionForm();
  }

  function startEditing(transaction) {
    setEditingId(transaction.id);
    setType(transaction.type);
    setDescription(transaction.description);
    setAmount(String(transaction.amount));
    setCategory(transaction.category);
    setDate(transaction.date);
    setFormError("");
    setSheet("transaction");
  }

  function validateTransactionForm() {
    const trimmedDescription = description.trim();
    const numericAmount = Number(amount);

    if (!trimmedDescription) return "Please enter a description for the transaction.";
    if (trimmedDescription.length > 100) return "Description must be 100 characters or less.";
    if (amount.trim() === "") return "Please enter an amount.";
    if (!Number.isFinite(numericAmount)) return "Please enter a valid amount.";
    if (numericAmount <= 0) return "Amount must be greater than zero.";
    if (!category) return "Please select a category.";
    if (!date) return "Please select a date.";
    if (Number.isNaN(new Date(`${date}T00:00:00`).getTime())) return "Please enter a valid date.";

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setError("");

    const validationError = validateTransactionForm();

    if (validationError) {
      setFormError(validationError);
      window.setTimeout(() => {
        if (!description.trim()) {
          document.getElementById("transaction-description")?.focus();
        } else if (
          amount.trim() === "" ||
          !Number.isFinite(Number(amount)) ||
          Number(amount) <= 0
        ) {
          document.getElementById("transaction-amount")?.focus();
        } else if (!date) {
          document.getElementById("transaction-date")?.focus();
        }
      }, 0);
      return;
    }

    try {
      setSubmitting(true);

      const transactionData = {
        type,
        description: description.trim(),
        amount: Number(amount),
        category,
        date,
      };

      const isEditing = editingId !== null;

      const response = await authorizedFetch(
        isEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(transactionData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save transaction.");
      }

      if (isEditing) {
        setTransactions((current) =>
          current.map((transaction) => (transaction.id === editingId ? data : transaction))
        );
        setSuccessMessage("Transaction updated.");
      } else {
        setTransactions((current) => [data, ...current]);
        setSuccessMessage("Transaction added.");
      }

      resetTransactionForm();
      setSheet(null);
    } catch (err) {
      setFormError(getErrorMessage(err, "Failed to save transaction."));
    } finally {
      setSubmitting(false);
    }
  }

  function handleDelete(transaction, event) {
    deleteTriggerRef.current = event?.currentTarget || null;
    setDeleteTarget(transaction);
  }

  function closeDeleteDialog() {
    if (deletingId !== null) {
      return;
    }
    setDeleteTarget(null);
    window.setTimeout(() => {
      deleteTriggerRef.current?.focus();
      deleteTriggerRef.current = null;
    }, 0);
  }

  async function confirmDeleteTransaction() {
    if (!deleteTarget) {
      return;
    }

    const transactionId = deleteTarget.id;

    try {
      setDeletingId(transactionId);
      setError("");

      const response = await authorizedFetch(`${API_URL}/${transactionId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete transaction.");
      }

      setTransactions((current) =>
        current.filter((transaction) => transaction.id !== transactionId)
      );

      if (editingId === transactionId) {
        resetTransactionForm();
        setSheet(null);
      }

      setDeleteTarget(null);
      setSuccessMessage("Transaction deleted.");
      deleteTriggerRef.current = null;
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete transaction."));
      setDeleteTarget(null);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleBudgetSave(event) {
    event.preventDefault();

    try {
      setSavingBudget(true);
      setBudgetError("");

      const value = Number(budgetInput);

      if (budgetInput.trim() === "" || !Number.isFinite(value) || value < 0) {
        throw new Error("Please enter a valid budget amount.");
      }

      const response = await authorizedFetch(BUDGET_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: value }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update budget.");
      }

      setMonthlyBudget(Number(data.amount) || 0);
      setBudgetInput(String(data.amount));
      setSuccessMessage("Monthly budget updated.");
      setSheet(null);
    } catch (err) {
      setBudgetError(getErrorMessage(err, "Failed to update budget."));
    } finally {
      setSavingBudget(false);
    }
  }

  function exportTransactionsToCsv(rowsToExport) {
    const header = ["Date", "Type", "Description", "Category", "Amount (KES)"];

    function escapeCsvValue(value) {
      const stringValue = String(value ?? "");
      if (/[",\n]/.test(stringValue)) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    }

    const rows = rowsToExport.map((transaction) => [
      transaction.date,
      transaction.type,
      transaction.description,
      transaction.category,
      transaction.amount,
    ]);

    const csvContent = [header, ...rows]
      .map((row) => row.map(escapeCsvValue).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `transactions-${formatLocalDate()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const signedIn = Boolean(authToken);
  const page = signedIn ? route : "/";

  if (page === "/") {
    return (
      <HomePage
        signedIn={signedIn}
        currentUser={currentUser}
        onOpenDashboard={() => navigate("/dashboard")}
        auth={{
          mode: authMode,
          username: authUsername,
          password: authPassword,
          confirmPassword: authConfirmPassword,
          error: authError,
          submitting: authSubmitting,
          setUsername: setAuthUsername,
          setPassword: setAuthPassword,
          setConfirmPassword: setAuthConfirmPassword,
          switchMode: switchAuthMode,
          onSubmit: handleAuthSubmit,
        }}
      />
    );
  }

  const tabs = [
    { path: "/dashboard", label: "Home", icon: "home" },
    { path: "/reports", label: "Stats", icon: "reports" },
  ];

  return (
    <div className="app-frame">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <main className="screen" id="main-content" tabIndex="-1">
        {error && (
          <div className="alert" role="alert" aria-live="assertive">
            <span>{error}</span>
            {loadFailed && (
              <button className="chip-button" type="button" onClick={loadDashboardData}>
                Retry
              </button>
            )}
          </div>
        )}

        {route === "/dashboard" && (
          <DashboardPage
            currentUser={currentUser}
            transactions={transactions}
            loading={loading}
            monthlyBudget={monthlyBudget}
            onQuickAdd={openNewTransaction}
            onEdit={startEditing}
            onOpenBudget={() => setSheet("budget")}
            onOpenAccount={() => setSheet("account")}
          />
        )}

        {route === "/reports" && (
          <ReportsPage
            transactions={transactions}
            loading={loading}
            onBack={() => navigate("/dashboard")}
            onExport={() => exportTransactionsToCsv(transactions)}
          />
        )}
      </main>

      <nav className="tabbar" aria-label="Pages">
        <a className="tab-logo" href="#/">
          <span className="logo-mark" aria-hidden="true">
            S
          </span>
          Smart Expense
        </a>
        {tabs.map((tab) => (
          <a
            key={tab.path}
            href={`#${tab.path}`}
            className={`tab${route === tab.path ? " on" : ""}`}
            aria-current={route === tab.path ? "page" : undefined}
          >
            <Icon name={tab.icon} size={22} />
            <span>{tab.label}</span>
          </a>
        ))}
        <button
          className="fab hex"
          type="button"
          onClick={() => openNewTransaction()}
          aria-label="Add transaction"
        >
          <Icon name="plus" size={24} />
          <span className="fab-label">Add transaction</span>
        </button>
        <button
          className={`tab${sheet === "budget" ? " on" : ""}`}
          type="button"
          onClick={() => setSheet("budget")}
        >
          <Icon name="wallet" size={22} />
          <span>Budget</span>
        </button>
        <button
          className={`tab${sheet === "account" ? " on" : ""}`}
          type="button"
          onClick={() => setSheet("account")}
        >
          <Icon name="user" size={22} />
          <span>Account</span>
        </button>
      </nav>

      {successMessage && (
        <div className="toast" role="status" aria-live="polite">
          <Icon name="check" size={16} />
          {successMessage}
        </div>
      )}

      {sheet === "transaction" && (
        <TransactionSheet
          onClose={closeTransactionSheet}
          onDelete={(transaction) => handleDelete(transaction)}
          deleting={deletingId !== null}
          transactions={transactions}
          form={{
            type,
            description,
            amount,
            category,
            date,
            error: formError,
            editingId,
            submitting,
            setType,
            setDescription,
            setAmount,
            setCategory,
            setDate,
            clearError: () => setFormError(""),
            onSubmit: handleSubmit,
          }}
        />
      )}

      {sheet === "budget" && (
        <BottomSheet title="Monthly budget" onClose={() => setSheet(null)}>
          <p className="muted">
            {monthlyBudget > 0
              ? `Your budget is ${formatCurrency(monthlyBudget)} a month.`
              : "Set a spending limit for the month and Home will show how much is left."}
          </p>
          {budgetError && (
            <div className="form-error" id="budget-error" role="alert">
              {budgetError}
            </div>
          )}
          <form onSubmit={handleBudgetSave} className="stack" noValidate>
            <label className="field" htmlFor="budget-input">
              <span>Amount per month</span>
              <div className="input-prefix">
                <span aria-hidden="true">Ksh</span>
                <input
                  id="budget-input"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="100"
                  value={budgetInput}
                  onChange={(event) => setBudgetInput(event.target.value)}
                  placeholder="25000"
                  aria-describedby={budgetError ? "budget-error" : undefined}
                  autoFocus
                />
              </div>
            </label>
            <button className="btn btn-holo" type="submit" disabled={savingBudget} aria-busy={savingBudget}>
              {savingBudget ? "Saving..." : "Save budget"}
            </button>
          </form>
        </BottomSheet>
      )}

      {sheet === "account" && (
        <BottomSheet title="Account" onClose={() => setSheet(null)}>
          <div className="account-row">
            <span className="avatar-hex hex" aria-hidden="true">
              <span className="hex">{(currentUser?.username || "?").slice(0, 1).toUpperCase()}</span>
            </span>
            <div>
              <strong>{currentUser?.username}</strong>
              <span className="muted small">{transactions.length} transactions recorded</span>
            </div>
          </div>
          <button
            className="btn btn-outline"
            type="button"
            onClick={() => {
              setSheet(null);
              exportTransactionsToCsv(transactions);
            }}
            disabled={transactions.length === 0}
          >
            <Icon name="download" size={18} />
            Export all to CSV
          </button>
          <a className="btn btn-outline" href="#/" onClick={() => setSheet(null)}>
            <Icon name="home" size={18} />
            Welcome page
          </a>
          <button className="btn btn-danger-outline" type="button" onClick={handleLogout}>
            <Icon name="logout" size={18} />
            Log out
          </button>
          <p className="legal muted small">
            <a href="/privacy.html">Privacy Policy</a> · <a href="/terms.html">Terms &amp; Conditions</a>
          </p>
        </BottomSheet>
      )}

      {deleteTarget && (
        <DeleteDialog
          transaction={deleteTarget}
          deleting={deletingId !== null}
          onCancel={closeDeleteDialog}
          onConfirm={confirmDeleteTransaction}
        />
      )}
    </div>
  );
}

export default App;
