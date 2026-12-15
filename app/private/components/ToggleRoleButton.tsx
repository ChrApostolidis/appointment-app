"use client";

import { ShieldCheck } from "lucide-react";
import { Button } from "@/app/components/ui/ui";

export function ToggleRoleButton({ onClick }: { onClick: () => void }) {
  return (
    <Button icon={ShieldCheck} onClick={onClick}>
      Toggle Role
    </Button>
  );
}
