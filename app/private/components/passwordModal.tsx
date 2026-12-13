"use client";

import { Modal } from "@/app/components/ui/Modal";

export default function PasswordModal({isOpen, onClose, children}: {isOpen: boolean, onClose: () => void, children: React.ReactNode}) {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Admin Pass"
      description="Put the 6-digit passcode to access this section."
      size="sm"
    >
      {children}
    </Modal>
  );
}
