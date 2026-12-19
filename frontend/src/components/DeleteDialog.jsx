import { useEffect, useRef } from "react";
import { formatCurrency, formatDisplayDate } from "../lib/finance.js";

export default function DeleteDialog({ transaction, deleting, onCancel, onConfirm }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !deleting) {
        onCancel();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [deleting, onCancel]);

  return (
    <div
      className="dialog-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) {
          onCancel();
        }
      }}
    >
      <section
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <h2 id="delete-dialog-title">Delete this transaction?</h2>
        <p id="delete-dialog-description" className="muted">
          This can’t be undone.
        </p>

        <div className="dialog-preview">
          <div>
            <strong>{transaction.description}</strong>
            <span className="muted">
              {transaction.category} · {formatDisplayDate(transaction.date)}
            </span>
          </div>
          <strong className={`amount ${transaction.type}`}>
            {transaction.type === "income" ? "+" : "−"}
            {formatCurrency(transaction.amount)}
          </strong>
        </div>

        <div className="dialog-actions">
          <button
            ref={cancelRef}
            className="secondary-button"
            type="button"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            className="danger-button"
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            aria-busy={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </section>
    </div>
  );
}
