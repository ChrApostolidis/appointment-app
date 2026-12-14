"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { Button } from "@/app/components/ui/ui";

export const MAX_MESSAGE_LENGTH = 2000;
const COUNTER_THRESHOLD = 1800;
const MIN_TEXTAREA_HEIGHT = 80; // ~3 rows
const MAX_TEXTAREA_HEIGHT = 220; // ~10 rows

export default function MessageComposer({
  onSend,
  sending,
}: {
  onSend: (body: string) => void;
  sending: boolean;
}) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Start at ~3 rows and auto-grow up to ~10 rows
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(
      Math.max(el.scrollHeight, MIN_TEXTAREA_HEIGHT),
      MAX_TEXTAREA_HEIGHT,
    )}px`;
  }, [text]);

  // Focus on open, but only with a fine pointer so phones don't pop the keyboard
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) {
      textareaRef.current?.focus();
    }
  }, []);

  const trimmed = text.trim();
  const canSend = trimmed.length > 0 && !sending;

  const submit = () => {
    if (!canSend) return;
    onSend(trimmed);
    setText("");
    textareaRef.current?.focus();
  };

  return (
    <div className="shrink-0 border-t border-border bg-surface-raised p-3">
      <div className="flex items-end gap-2 rounded-lg border border-border bg-surface-sunken p-1.5 shadow-[inset_0_1px_0_0_var(--shadow-hard)] focus-within:border-primary">
        <textarea
          ref={textareaRef}
          value={text}
          rows={1}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Type a message..."
          aria-label="Message"
          className="no-scrollbar flex-1 resize-none bg-transparent px-2 py-1.5 text-sm leading-5 text-foreground outline-none placeholder:text-subtle"
          style={{
            minHeight: MIN_TEXTAREA_HEIGHT,
            maxHeight: MAX_TEXTAREA_HEIGHT,
          }}
        />
        <Button
          variant="primary"
          size="sm"
          iconOnly
          icon={SendHorizontal}
          aria-label="Send message"
          disabled={!canSend}
          onClick={submit}
        />
      </div>
      <div className="mt-1 flex items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
        <span>Enter to send, Shift + Enter for a new line</span>
        {text.length > COUNTER_THRESHOLD && (
          <span
            className={
              text.length >= MAX_MESSAGE_LENGTH ? "text-danger" : undefined
            }
          >
            {text.length}/{MAX_MESSAGE_LENGTH}
          </span>
        )}
      </div>
    </div>
  );
}
