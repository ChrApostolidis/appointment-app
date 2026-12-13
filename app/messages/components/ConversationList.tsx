"use client";

import { format } from "date-fns";
import type { ConversationSummary } from "@/app/messages/actions/actions";
import Avatar from "./Avatar";

export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function shortTime(iso: string): string {
  const date = new Date(iso);
  const seconds = Math.max(0, (Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return format(date, "d MMM");
}

export default function ConversationList({
  conversations,
  selectedId,
  onSelect,
}: {
  conversations: ConversationSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className="no-scrollbar h-full min-h-0 overflow-y-auto p-2">
      {conversations.map((c) => {
        const selected = c.id === selectedId;
        const hasUnread = c.unreadCount > 0;
        return (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onSelect(c.id)}
              aria-current={selected ? "true" : undefined}
              aria-label={`Open conversation with ${c.otherPartyName}${
                hasUnread ? `, ${c.unreadCount} unread` : ""
              }`}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${FOCUS_RING} focus-visible:-outline-offset-2 ${
                selected ? "bg-primary-muted" : "hover:bg-surface-hover"
              }`}
            >
              <Avatar name={c.otherPartyName} logoUrl={c.otherPartyLogoUrl} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`truncate text-sm text-foreground ${
                      hasUnread ? "font-semibold" : "font-medium"
                    }`}
                  >
                    {c.otherPartyName}
                  </span>
                  <span
                    className="shrink-0 text-[11px] text-muted-foreground"
                    suppressHydrationWarning
                  >
                    {shortTime(c.lastMessageAt)}
                  </span>
                </div>
                {c.otherPartySubtitle && (
                  <p className="truncate text-[11px] text-subtle">
                    {c.otherPartySubtitle}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <span
                    className={`truncate text-xs ${
                      hasUnread ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {c.lastMessagePreview
                      ? `${c.lastMessageSenderIsMe ? "You: " : ""}${c.lastMessagePreview}`
                      : "No messages yet"}
                  </span>
                  {hasUnread && (
                    <span className="ml-auto inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                      {c.unreadCount > 99 ? "99+" : c.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
