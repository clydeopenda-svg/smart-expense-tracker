import { useEffect, useRef } from "react";
import Icon from "./Icon.jsx";

// A panel that slides up from the bottom (centred dialog on wide screens).
// Escape or a tap on the backdrop closes it; focus moves into it on open and
// returns to whatever opened it on close.
export default function BottomSheet({ title, onClose, children, labelledBy }) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const opener = document.activeElement;
    const panel = panelRef.current;
    const firstField = panel?.querySelector("[autofocus], input, select, textarea");
    (firstField || panel)?.focus({ preventScroll: true });

    function handleKeyDown(event) {
      if (event.key === "Escape" && !document.querySelector(".dialog-overlay")) {
        onCloseRef.current();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.classList.add("sheet-open");
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("sheet-open");
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  const titleId = labelledBy || "sheet-title";

  return (
    <div
      className="sheet-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={panelRef}
        tabIndex="-1"
      >
        <div className="sheet-grip" aria-hidden="true" />
        <div className="sheet-head">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </section>
    </div>
  );
}
