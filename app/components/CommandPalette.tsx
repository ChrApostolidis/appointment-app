"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, type LucideIcon, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDialog, useIsClient } from "./ui/dialog";
import { cx, Kbd } from "./ui/ui";

export type PaletteItem = {
  id: string;
  group: string;
  label: string;
  icon: LucideIcon;
  run: () => void;
};

/** Command Palette (N8): top-anchored list of pages and actions, filtered as you type. */
export default function CommandPalette({
  open,
  onClose,
  items,
}: {
  open: boolean;
  onClose: () => void;
  items: PaletteItem[];
}) {
  const isClient = useIsClient();
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  useDialog(open, panelRef, onClose);

  const q = query.trim().toLowerCase();
  const filtered = items.filter((i) => i.label.toLowerCase().includes(q));
  const current = Math.min(active, Math.max(filtered.length - 1, 0));

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [current, open]);

  const run = (i: number) => {
    const item = filtered[i];
    if (!item) return;
    onClose();
    item.run();
  };

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            className="absolute inset-0 bg-black/30 dark:bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            onClick={onClose}
          />
          <div className="pointer-events-none relative flex justify-center px-4 pt-20">
            <motion.div
              ref={panelRef}
              data-command-palette
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              tabIndex={-1}
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.1 } }}
              transition={{ duration: 0.18, ease: [0.2, 0.9, 0.3, 1.15] }}
              className="pointer-events-auto w-full max-w-xl overflow-hidden rounded-t-xl rounded-b-md border border-border bg-surface-raised text-foreground shadow-[0_4px_0_2px_var(--shadow-hard)] outline-none"
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive(Math.min(current + 1, Math.max(filtered.length - 1, 0)));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive(Math.max(current - 1, 0));
                } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  run(current);
                }
              }}
            >
              <div className="flex items-center gap-2 border-b border-border px-4">
                <Search className="h-4 w-4 text-subtle" aria-hidden="true" />
                <input
                  data-autofocus
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-activedescendant={filtered.length ? `${listId}-${current}` : undefined}
                  aria-label="Search pages and actions"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(0);
                  }}
                  placeholder="Search pages and actions..."
                  className="h-12 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-subtle"
                />
              </div>
              <div ref={listRef} id={listId} role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-1.5">
                {filtered.length === 0 && (
                  <div className="py-8 text-center text-sm text-muted-foreground">Nothing matches &ldquo;{query}&rdquo;</div>
                )}
                {filtered.map((item, i) => {
                  const showGroup = i === 0 || filtered[i - 1].group !== item.group;
                  return (
                    <div key={item.id} role="presentation">
                      {showGroup && (
                        <div role="presentation" className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                          {item.group}
                        </div>
                      )}
                      <div
                        id={`${listId}-${i}`}
                        role="option"
                        aria-selected={i === current}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => run(i)}
                        className={cx(
                          "flex h-9 w-full cursor-pointer items-center gap-3 rounded-[5px] px-2 text-left text-sm text-foreground",
                          i === current && "bg-surface-hover"
                        )}
                      >
                        <item.icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        {item.label}
                        {i === current && <CornerDownLeft className="ml-auto h-3.5 w-3.5 text-subtle" aria-hidden="true" />}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-4 border-t border-border bg-surface px-4 py-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd> Move
                </span>
                <span className="flex items-center gap-1.5">
                  <Kbd>↵</Kbd> Select
                </span>
                <span className="ml-auto flex items-center gap-1.5">
                  <Kbd>Esc</Kbd> Close
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
