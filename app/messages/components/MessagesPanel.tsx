"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, RotateCw } from "lucide-react";
import { SlideOver, Skeleton, Alert } from "@/app/components/ui/extra";
import { Button, ButtonLink, EmptyState } from "@/app/components/ui/ui";
import type { userType } from "@/app/registerForms/components/LockedRegisterForm";
import {
  getConversations,
  type ChatMessage,
  type ConversationSummary,
} from "@/app/messages/actions/actions";
import ConversationList from "./ConversationList";
import ChatWindow from "./ChatWindow";

const CONVERSATIONS_POLL_MS = 10_000;

export type MessagesPanelRequest = {
  // Bumped on every open request so the panel resets to the asked-for view
  key: number;
  conversationId: string | null;
};

function sortByRecent(list: ConversationSummary[]) {
  return [...list].sort(
    (a, b) =>
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime(),
  );
}

export default function MessagesPanel({
  user,
  request,
  onClose,
}: {
  user: userType;
  request: MessagesPanelRequest | null;
  onClose: () => void;
}) {
  // Keep the last request around while the panel slides out, so it doesn't
  // empty itself mid-animation. PanelContent (and its polling) unmounts shortly after.
  const [shown, setShown] = useState<MessagesPanelRequest | null>(request);
  if (request && request !== shown) setShown(request);

  useEffect(() => {
    if (request) return;
    const t = setTimeout(() => setShown(null), 400);
    return () => clearTimeout(t);
  }, [request]);

  return (
    <SlideOver
      open={request !== null}
      onClose={onClose}
      title="Messages"
      width="w-full max-w-none! sm:w-[420px]"
    >
      {shown && (
        <PanelContent
          key={shown.key}
          user={user}
          initialConversationId={shown.conversationId}
          onClose={onClose}
        />
      )}
    </SlideOver>
  );
}

function PanelContent({
  user,
  initialConversationId,
  onClose,
}: {
  user: userType;
  initialConversationId: string | null;
  onClose: () => void;
}) {
  const [conversations, setConversations] = useState<
    ConversationSummary[] | null
  >(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialConversationId,
  );
  const [notFound, setNotFound] = useState(false);

  const selectedIdRef = useRef(selectedId);
  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const refresh = useCallback(async () => {
    try {
      const res = await getConversations();
      if (!res.ok) {
        setLoadError(res.error);
        return;
      }
      setLoadError(null);
      // The open conversation is being read live, so never show it as unread
      setConversations(
        sortByRecent(
          res.data.map((c) =>
            c.id === selectedIdRef.current ? { ...c, unreadCount: 0 } : c,
          ),
        ),
      );
    } catch {
      setLoadError("Something went wrong. Please check your connection.");
    }
  }, []);

  // Load on open, then poll while the tab is visible
  useEffect(() => {
    let inFlight = false;
    const tick = async () => {
      if (document.visibilityState !== "visible" || inFlight) return;
      inFlight = true;
      await refresh();
      inFlight = false;
    };

    void tick();
    const intervalId = setInterval(tick, CONVERSATIONS_POLL_MS);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void tick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh]);

  const selected =
    selectedId && conversations
      ? (conversations.find((c) => c.id === selectedId) ?? null)
      : null;

  // A requested conversation that isn't in the list: fall back to the list
  if (selectedId && conversations && !selected) {
    setSelectedId(null);
    setNotFound(true);
  }

  const handleSelect = (id: string) => {
    setNotFound(false);
    setSelectedId(id);
  };

  const handleRead = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev?.some((c) => c.id === conversationId && c.unreadCount > 0)
        ? prev.map((c) =>
            c.id === conversationId ? { ...c, unreadCount: 0 } : c,
          )
        : prev,
    );
  }, []);

  const handleSent = useCallback(
    (conversationId: string, message: ChatMessage) => {
      setConversations((prev) => {
        const target = prev?.find((c) => c.id === conversationId);
        if (!prev || !target) return prev;
        const updated: ConversationSummary = {
          ...target,
          lastMessagePreview: message.body,
          lastMessageSenderIsMe: true,
          lastMessageAt: message.createdAt,
        };
        return [updated, ...prev.filter((c) => c.id !== conversationId)];
      });
    },
    [],
  );

  if (selected) {
    return (
      <ChatWindow
        key={selected.id}
        conversation={selected}
        userId={user.id}
        onBack={() => setSelectedId(null)}
        onRead={handleRead}
        onSent={handleSent}
      />
    );
  }

  const totalUnread =
    conversations?.reduce((sum, c) => sum + c.unreadCount, 0) ?? 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {totalUnread > 0 && (
        <div className="shrink-0 border-b border-border px-4 py-2 text-xs font-medium text-primary">
          {totalUnread} new
        </div>
      )}

      {notFound && (
        <div role="alert" className="shrink-0 p-2">
          <Alert variant="danger">That conversation could not be found.</Alert>
        </div>
      )}

      {conversations === null && loadError === null && <ListSkeleton />}

      {conversations === null && loadError !== null && (
        <div className="flex flex-1 flex-col items-center justify-center">
          <EmptyState
            icon={MessageCircle}
            title="Could not load your messages"
            text={loadError}
            action={
              <Button
                variant="primary"
                size="sm"
                icon={RotateCw}
                onClick={() => {
                  setLoadError(null);
                  void refresh();
                }}
              >
                Try again
              </Button>
            }
          />
        </div>
      )}

      {conversations !== null && conversations.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center">
          <EmptyState
            icon={MessageCircle}
            title="No conversations yet"
            text={
              user.role === "user"
                ? "Message a provider from their profile page."
                : "When customers message you, conversations appear here."
            }
            action={
              user.role === "user" ? (
                <ButtonLink href="/book" variant="primary" size="sm" onClick={onClose}>
                  Browse providers
                </ButtonLink>
              ) : undefined
            }
          />
        </div>
      )}

      {conversations !== null && conversations.length > 0 && (
        <div className="min-h-0 flex-1">
          <ConversationList
            conversations={conversations}
            selectedId={null}
            onSelect={handleSelect}
          />
        </div>
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-1 overflow-hidden p-2"
      aria-busy="true"
      aria-label="Loading conversations"
    >
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2.5">
          <Skeleton className="h-10 w-10 shrink-0 rounded-md" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}
