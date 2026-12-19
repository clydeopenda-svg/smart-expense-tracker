import BottomSheet from "./BottomSheet.jsx";
import Icon from "./Icon.jsx";
import { formCategories } from "../lib/finance.js";

export default function TransactionSheet({ form, onClose, onDelete, deleting, transactions }) {
  const isEditing = form.editingId !== null;
  const isIncome = form.type === "income";
  const editingTransaction = isEditing
    ? transactions.find((transaction) => transaction.id === form.editingId)
    : null;

  function update(setter) {
    return (event) => {
      setter(event.target.value);
      form.clearError();
    };
  }

  return (
    <BottomSheet title={isEditing ? "Edit transaction" : "New transaction"} onClose={onClose}>
      <div className="segs" role="radiogroup" aria-label="Transaction type">
        <button
          type="button"
          role="radio"
          aria-checked={!isIncome}
          className={`seg${!isIncome ? " on" : ""}`}
          onClick={() => {
            form.setType("expense");
            if (form.category === "Salary") form.setCategory("Food");
            form.clearError();
          }}
        >
          Expense
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={isIncome}
          className={`seg${isIncome ? " on" : ""}`}
          onClick={() => {
            form.setType("income");
            form.clearError();
          }}
        >
          Income
        </button>
      </div>

      {form.error && (
        <div className="form-error" id="transaction-form-error" role="alert">
          {form.error}
        </div>
      )}

      <form
        onSubmit={form.onSubmit}
        noValidate
        className="stack"
        aria-describedby={form.error ? "transaction-form-error" : undefined}
      >
        <label className="field amount-field" htmlFor="transaction-amount">
          <span>Amount</span>
          <div className="input-prefix big">
            <span aria-hidden="true">Ksh</span>
            <input
              id="transaction-amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={update(form.setAmount)}
              placeholder="0"
              autoFocus
              aria-invalid={form.error && (!form.amount || Number(form.amount) <= 0) ? "true" : "false"}
            />
          </div>
        </label>

        <label className="field" htmlFor="transaction-description">
          <span>Description</span>
          <input
            id="transaction-description"
            type="text"
            value={form.description}
            onChange={update(form.setDescription)}
            placeholder={isIncome ? "e.g. December salary" : "e.g. Groceries at Naivas"}
            maxLength="100"
            aria-invalid={form.error && !form.description.trim() ? "true" : "false"}
          />
        </label>

        <fieldset className="field">
          <legend>Category</legend>
          <div className="category-picker">
            {formCategories.map((item) => (
              <button
                key={item.name}
                type="button"
                className={`cat-option${form.category === item.name ? " on" : ""}`}
                aria-pressed={form.category === item.name}
                onClick={() => {
                  form.setCategory(item.name);
                  form.clearError();
                }}
              >
                <span className="cat-hex hex" aria-hidden="true">
                  <span className="hex">
                    <Icon name={item.icon} size={18} />
                  </span>
                </span>
                <span className="cat-label">{item.name}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field" htmlFor="transaction-date">
          <span>Date</span>
          <input
            id="transaction-date"
            type="date"
            value={form.date}
            onChange={update(form.setDate)}
            aria-invalid={form.error && !form.date ? "true" : "false"}
          />
        </label>

        <button className="btn btn-holo" type="submit" disabled={form.submitting} aria-busy={form.submitting}>
          {form.submitting
            ? "Saving..."
            : isEditing
            ? "Save changes"
            : isIncome
            ? "Add income"
            : "Add expense"}
        </button>

        {editingTransaction && (
          <button
            className="btn btn-danger-outline"
            type="button"
            onClick={() => onDelete(editingTransaction)}
            disabled={deleting}
          >
            Delete transaction
          </button>
        )}
      </form>
    </BottomSheet>
  );
}
