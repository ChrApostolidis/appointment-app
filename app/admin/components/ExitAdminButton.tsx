"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toggleRole } from "@/app/actions/toggleRole";
import { Button } from "@/app/components/ui/ui";

export default function ExitAdminButton() {
  const router = useRouter();

  const handleExit = async () => {
    await toggleRole();
    router.push("/private");
  };

  return (
    <Button variant="danger" onClick={handleExit}>
      <span className="flex items-center gap-2">
        <LogOut size={16} />
        Exit Admin
      </span>
    </Button>
  );
}
