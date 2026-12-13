"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { ReactNode, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useDialog, useIsClient } from "./dialog";
import { Button, cx } from "./ui";

/**
 * Sits near the top (not centred), light backdrop so the page stays visible,
 * rounder top corners, hard offset shadow, quick drop-in with a slight overshoot.
 * Rendered into document.body so a transformed or z-indexed parent can't clip it.
 * Closes on the X, Escape or a backdrop click; there is no Cancel button.
 * Focus moves in on open, Tab stays inside, and focus goes back to the opener on close.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  "aria-label": ariaLabel,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  /** Optional: without it the header holds only the close button, and the body brings its own heading. */
  title?: string;
  description?: string;
  /** Accessible name when there is no title. */
  "aria-label"?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const titleId = useId();
  const descriptionId = useId();
  useDialog(open, panelRef, onClose);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-black/30 dark:bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
          />
          <div className="pointer-events-none relative flex h-full justify-center overflow-y-auto px-4 pt-[10vh] pb-10">
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={title ? titleId : undefined}
              aria-label={title ? undefined : ariaLabel}
              aria-describedby={description ? descriptionId : undefined}
              tabIndex={-1}
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.12 } }}
              transition={{ duration: 0.22, ease: [0.2, 0.9, 0.3, 1.15] }}
              className={cx(
                "pointer-events-auto h-fit w-full rounded-t-xl rounded-b-md border border-border bg-surface-raised text-foreground outline-none",
                "shadow-[0_4px_0_2px_var(--shadow-hard)]",
                size === "sm" ? "max-w-md" : size === "lg" ? "max-w-2xl" : size === "xl" ? "max-w-4xl" : "max-w-lg"
              )}
            >
              <div
                className={cx(
                  "flex items-start gap-4 px-5 pt-4 pb-3",
                  title || description ? "justify-between" : "justify-end"
                )}
              >
                {(title || description) && (
                  <div>
                    {title && (
                      <h2 id={titleId} className="text-base font-semibold text-foreground">
                        {title}
                      </h2>
                    )}
                    {description && (
                      <p id={descriptionId} className="mt-0.5 text-sm text-muted-foreground">
                        {description}
                      </p>
                    )}
                  </div>
                )}
                <Button variant="transparent" size="sm" iconOnly icon={X} aria-label="Close" onClick={onClose} />
              </div>
              <div className="px-5 pb-5">{children}</div>
              {footer && (
                <div className="flex items-center justify-end gap-2 rounded-b-md border-t border-border bg-surface px-5 py-3">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
