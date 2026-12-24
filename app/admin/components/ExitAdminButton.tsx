"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { exitAdmin } from "@/app/actions/adminRole";
import { Button } from "@/app/components/ui/ui";

export default function ExitAdminButton() {
  const router = useRouter();

  const handleExit = async () => {
    await exitAdmin();
    router.push("/private");
  };

  return (
    <Button variant="danger" icon={LogOut} onClick={handleExit}>
      Exit Admin
    </Button>
  );
}
