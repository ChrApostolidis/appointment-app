"use client";

import { RefObject, useEffect, useRef, useSyncExternalStore } from "react";

/* Shared behaviour for Modal and SlideOver. */

const noopSubscribe = () => () => {};
/** False during SSR and hydration, true on the client: portals need document.body. */
export const useIsClient = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  'input:not([type="hidden"]):not([disabled])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

/** What gets focus when a dialog opens; falls back to the panel itself. */
const AUTOFOCUS = '[data-autofocus], input:not([type="hidden"]):not([disabled]), textarea:not([disabled])';

function focusableIn(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
}

/** Open dialogs, newest last: only the top one reacts to Escape and Tab. */
const openStack: object[] = [];

/**
 * While `open`: Escape calls onClose, Tab and Shift+Tab stay inside the panel, the page doesn't scroll,
 * focus moves into the panel, and on close it goes back to whatever had focus before.
 * The panel needs tabIndex={-1}.
 */
export function useDialog(open: boolean, panelRef: RefObject<HTMLElement | null>, onClose: () => void) {
  // Callers often pass an inline arrow; keep the latest one without re-running the open effect
  // (re-running it would move focus back to the first input on every parent render).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const token = {};
    openStack.push(token);
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const onKey = (e: KeyboardEvent) => {
      if (openStack[openStack.length - 1] !== token) return;
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      const panel = panelRef.current;
      if (e.key !== "Tab" || !panel) return;
      const items = focusableIn(panel);
      const active = document.activeElement;
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const outside = !active || active === panel || !panel.contains(active);
      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const t = setTimeout(() => {
      const panel = panelRef.current;
      (panel?.querySelector<HTMLElement>(AUTOFOCUS) ?? panel)?.focus();
    }, 50);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      clearTimeout(t);
      openStack.splice(openStack.indexOf(token), 1);
      if (opener?.isConnected) opener.focus();
    };
  }, [open, panelRef]);
}
