"use client";

import { FormEvent, useState, useTransition } from "react";
import { MessageSquare } from "lucide-react";
import ThemeSwitcher from "@/app/components/shell/ThemeSwitcher";
import { Avatar, Button, Panel, PanelHeader, PanelRow } from "@/app/components/ui/ui";
import { Field, PasswordInput } from "@/app/components/ui/extra";
import { Modal } from "@/app/components/ui/Modal";
import { useToast } from "@/app/components/ui/Toast";
import { openMessagesPanel } from "@/app/messages/events";
import { startConversation } from "@/app/messages/actions/actions";
import { deleteAccount, type UpcomingBooking } from "@/auth/actions/deleteAccount";

export default function SettingsPanel({
  role,
  upcomingBookings,
}: {
  role: "user" | "provider" | "admin";
  upcomingBookings: UpcomingBooking[];
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const close = () => {
    if (isPending) return;
    setOpen(false);
    setPassword("");
    setError(null);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!password) return;
    startTransition(async () => {
      // On success the action signs out and redirects, so only an error comes back.
      const message = await deleteAccount(password);
      if (message) setError(message);
    });
  };

  const message = async (b: UpcomingBooking) => {
    let conversationId = b.conversationId;
    // Customers can open a new conversation; providers reply in existing ones.
    if (!conversationId && role === "user") {
      const result = await startConversation(b.providerId);
      if (!result.ok) return toast({ title: result.error, variant: "danger" });
      conversationId = result.data.conversationId;
    }
    close();
    openMessagesPanel(conversationId ?? undefined);
  };

  const others = role === "provider" ? "customer" : "provider";

  return (
    <div className="space-y-5">
      <Panel>
        <PanelHeader title="Appearance" />
        <PanelRow label="Theme">
          <ThemeSwitcher id="settings-theme" />
        </PanelRow>
      </Panel>

      <Panel className="border-danger/40">
        <PanelHeader title="Danger zone" />
        <PanelRow label="Delete account">
          <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
            Delete account
          </Button>
        </PanelRow>
      </Panel>

      <Modal
        open={open}
        onClose={close}
        title="Delete account"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button onClick={close} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" form="delete-account-form" variant="danger" disabled={!password || isPending}>
              {isPending ? "Deleting…" : "Delete account"}
            </Button>
          </div>
        }
      >
        <form id="delete-account-form" onSubmit={onSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your profile, bookings and messages will be deleted for good. This can&apos;t be undone.
          </p>

          {upcomingBookings.length > 0 && (
            <section aria-labelledby="cancelled-bookings-title">
              <h3
                id="cancelled-bookings-title"
                className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
              >
                {upcomingBookings.length === 1 ? "1 booking will be cancelled" : `${upcomingBookings.length} bookings will be cancelled`}
              </h3>
              <ul className="max-h-48 divide-y divide-border-muted overflow-y-auto rounded-md border border-border">
                {upcomingBookings.map((b) => {
                  const canMessage = b.conversationId !== null || role === "user";
                  return (
                    <li key={b.id} className="flex items-center gap-3 px-3 py-2">
                      <Avatar name={b.otherName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">{b.otherName}</p>
                        <p className="text-xs text-muted-foreground">{b.whenLabel}</p>
                      </div>
                      {canMessage && (
                        <Button
                          variant="transparent"
                          size="xs"
                          icon={MessageSquare}
                          onClick={() => message(b)}
                          aria-label={`Message ${b.otherName}`}
                        >
                          Message
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Each {others} gets a cancellation email.
              </p>
            </section>
          )}

          <Field label="Password" htmlFor="delete-account-password" error={error ?? undefined}>
            <PasswordInput
              id="delete-account-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              autoComplete="current-password"
              placeholder="Your password"
              autoFocus
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
