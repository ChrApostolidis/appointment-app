"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ToggleRoleButton } from "./ToggleRoleButton";
import PasswordModal from "./passwordModal";
import { PinInput, Alert } from "@/app/components/ui/extra";
import { passwordCheck } from "@/app/actions/passwordCheck";
import { toggleRole } from "@/app/actions/toggleRole";

export default function PrivatePageClient() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [wrong, setWrong] = useState(false);
  // Remounts the PIN boxes so a wrong code can be retyped from empty
  const [attempt, setAttempt] = useState(0);
  const checking = useRef(false);

  const close = () => {
    setIsOpen(false);
    setWrong(false);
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
            onChange={() => setWrong(false)}
            onComplete={async (pin) => {
              // onComplete can fire again while a check is running; check once per entry
              if (checking.current) return;
              checking.current = true;
              try {
                const isValid = await passwordCheck(pin);
                if (isValid) {
                  await toggleRole();
                  router.push("/admin");
                } else {
                  setWrong(true);
                  setAttempt((n) => n + 1);
                }
              } finally {
                checking.current = false;
              }
            }}
          />
          {wrong && <Alert variant="danger">Incorrect passcode. Try again.</Alert>}
        </div>
      </PasswordModal>
    </>
  );
}
