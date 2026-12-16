import { RotateCcw, X } from "lucide-react";
import { Modal } from "@/app/components/ui/Modal";
import { Button } from "@/app/components/ui/ui";

type FailedModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function FailedModal({ isOpen, onClose }: FailedModalProps) {
  return (
    <Modal open={isOpen} onClose={onClose} size="sm" title="Booking failed">
      <div className="flex flex-col items-center py-2 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-danger/30 bg-danger/10 text-danger">
          <X className="h-6 w-6" strokeWidth={2.5} />
        </div>
        <p className="text-sm font-medium text-foreground">Your appointment could not be booked</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Please try again later. If the issue persists, contact support for assistance.
        </p>
        <div className="mt-5">
          <Button variant="primary" icon={RotateCcw} onClick={onClose} data-autofocus>
            Try again
          </Button>
        </div>
      </div>
    </Modal>
  );
}
