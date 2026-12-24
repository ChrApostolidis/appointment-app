"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ToggleRoleButton } from "./ToggleRoleButton";
import PasswordModal from "./passwordModal";
import { PinInput, Alert } from "@/app/components/ui/extra";
import { enterAdmin } from "@/app/actions/adminRole";

export default function PrivatePageClient() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();
  // Remounts the PIN boxes so a wrong code can be retyped from empty
  const [attempt, setAttempt] = useState(0);
  const checking = useRef(false);

  const close = () => {
    setIsOpen(false);
    setError(undefined);
  };

  return (
    <>
      <ToggleRoleButton onClick={() => (isOpen ? close() : setIsOpen(true))} />

      <PasswordModal isOpen={isOpen} onClose={close}>
        <div className="flex flex-col gap-4">
          <PinInput
            key={attempt}
            length={6}
            mask
            className="justify-center"
            onChange={() => setError(undefined)}
            onComplete={async (pin) => {
              // onComplete can fire again while a check is running; check once per entry
              if (checking.current) return;
              checking.current = true;
              try {
                const message = await enterAdmin(pin);
                if (message) {
                  setError(message);
                  setAttempt((n) => n + 1);
                } else {
                  router.push("/admin");
                }
              } catch {
                setError("Something went wrong. Check your connection and try again.");
                setAttempt((n) => n + 1);
              } finally {
                checking.current = false;
              }
            }}
          />
          {error && <Alert variant="danger">{error}</Alert>}
        </div>
      </PasswordModal>
    </>
  );
}
