"use client";

import { SearchX } from "lucide-react";
import { ButtonLink, EmptyState, Panel } from "@/app/components/ui/ui";

export default function ProviderNotFound() {
  return (
    <Panel>
      <EmptyState
        icon={SearchX}
        title="Provider not found"
        text="The provider you're looking for doesn't exist."
        action={
          <ButtonLink href="/book" variant="primary">
            Back to providers
          </ButtonLink>
        }
      />
    </Panel>
  );
}
