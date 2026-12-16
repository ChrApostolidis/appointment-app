"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { singleProvider } from "../../actions/actions";
import { Button, Panel, PanelHeader } from "@/app/components/ui/ui";
import { Alert } from "@/app/components/ui/extra";
import { startConversation } from "@/app/messages/actions/actions";
import { openMessagesPanel } from "@/app/messages/events";
import { Service } from "@/drizzle/schema";
import { formatPrice } from "@/lib/utils";

export default function ServiceSection({
  provider,
  providerId,
  userRole,
  currentUserId,
  services = [],
}: {
  provider: singleProvider;
  providerId: string;
  userRole: string;
  currentUserId: string;
  services?: Service[];
}) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canMessage = userRole === "user" && currentUserId !== providerId;

  const handleMessage = async () => {
    setIsPending(true);
    setError(null);
    try {
      const result = await startConversation(providerId);
      if (result.ok) {
        openMessagesPanel(result.data.conversationId);
      } else {
        setError(result.error);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setIsPending(false);
  };

  return (
    <>
      <Panel>
        <PanelHeader
          title="About"
          action={
            canMessage && (
              <Button size="sm" icon={MessageSquare} onClick={handleMessage} disabled={isPending}>
                {isPending ? "Opening chat…" : "Message Provider"}
              </Button>
            )
          }
        />
        <div className="px-4 py-4">
          <p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
            {provider.description || "This provider has not added a description yet."}
          </p>
          {error && (
            <div role="alert" className="mt-4">
              <Alert variant="danger">{error}</Alert>
            </div>
          )}
        </div>
      </Panel>

      {services.length > 0 && (
        <Panel>
          <PanelHeader title="Services" />
          <ul className="divide-y divide-border-muted">
            {services.map((s) => (
              <li key={s.id} className="flex items-center gap-4 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">{s.name}</p>
                  {s.description && (
                    <p className="mt-0.5 text-xs text-muted-foreground">{s.description}</p>
                  )}
                </div>
                <span className="text-sm font-medium text-foreground">{formatPrice(s.price)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
