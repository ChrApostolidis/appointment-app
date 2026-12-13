"use client";

import { useRef, useState } from "react";
import { ToggleRoleButton } from "./ToggleRoleButton";
import PasswordModal from "./passwordModal";
import { PinInput } from "@/app/components/ui/extra";
import { passwordCheck } from "@/app/actions/passwordCheck";
import { redirect } from "next/navigation";
import { toggleRole } from "@/app/actions/toggleRole";

export default function PrivatePageClient() {
  const [isOpen, setIsOpen] = useState(false);
  const checking = useRef(false);

  return (
    <div className="flex gap-2">
      <ToggleRoleButton onClick={() => setIsOpen(!isOpen)} />

      <PasswordModal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <PinInput length={6} mask className="justify-center" onComplete={async (pin) => {
          // onComplete can fire again while a check is running; check once per entry
          if (checking.current) return;
          checking.current = true;
          try {
            const isValid = await passwordCheck(pin);
            if (isValid) {
              await toggleRole();
              redirect("/admin");
            }
          } finally {
            checking.current = false;
          }
        }} />
      </PasswordModal>
    </div>
  );
}
