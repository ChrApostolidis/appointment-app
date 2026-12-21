"use client";

import { SearchX } from "lucide-react";
import { ButtonLink, EmptyState, Panel } from "@/app/components/ui/ui";

export default function NotFoundState({
  title,
  text,
  href,
  label,
}: {
  title: string;
  text: string;
  href: string;
  label: string;
}) {
  return (
    <Panel>
      <EmptyState
        icon={SearchX}
        title={title}
        text={text}
        action={
          <ButtonLink href={href} variant="primary">
            {label}
          </ButtonLink>
        }
      />
    </Panel>
  );
}
