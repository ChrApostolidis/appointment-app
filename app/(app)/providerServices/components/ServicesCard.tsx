"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Service } from "@/drizzle/schema";
import { Button, Toggle, Tooltip, cx } from "@/app/components/ui/ui";
import { useToast } from "@/app/components/ui/Toast";
import { deleteService, toggleService } from "../actions/serviceActions";
import { formatPrice } from "@/lib/utils";

type ServicesCardProps = {
  service: Service;
  onEdit: (service: Service) => void;
};

export default function ServicesCard({ service, onEdit }: ServicesCardProps) {
  const [enabled, setEnabled] = useState(service.isActive);
  const router = useRouter();
  const toast = useToast();

  const handleToggle = async () => {
    const next = !enabled;
    setEnabled(next);
    const result = await toggleService(service.id, next);
    if (result.error) {
      setEnabled(!next);
      toast({ title: result.error, variant: "danger" });
      return;
    }
    router.refresh();
  };

  const handleDelete = async () => {
    const result = await deleteService(service.id);
    if (result.error) {
      toast({ title: result.error, variant: "danger" });
      return;
    }
    toast({ title: "Service deleted", variant: "success" });
    router.refresh();
  };

  return (
    <li className="group flex items-center gap-3 border-b border-border-muted px-4 py-3 last:border-0 hover:bg-surface-hover">
      <div className={cx("min-w-0 flex-1", !enabled && "opacity-60")}>
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">{service.name}</span>
          {!enabled && <span className="text-xs text-muted-foreground">Inactive</span>}
        </div>
        {service.description && (
          <div className="text-xs text-muted-foreground">{service.description}</div>
        )}
      </div>
      <span className={cx("font-mono text-sm text-foreground", !enabled && "opacity-60")}>
        {formatPrice(service.price)}
      </span>
      <div className="flex gap-1 transition-opacity focus-within:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
        <Tooltip label="Edit">
          <Button
            variant="transparent"
            size="xs"
            iconOnly
            icon={Pencil}
            aria-label={`Edit ${service.name}`}
            onClick={() => onEdit(service)}
          />
        </Tooltip>
        <Tooltip label="Delete">
          <Button
            variant="transparent"
            size="xs"
            iconOnly
            icon={Trash2}
            aria-label={`Delete ${service.name}`}
            onClick={handleDelete}
          />
        </Tooltip>
      </div>
      <Toggle
        checked={enabled}
        onChange={handleToggle}
        label={enabled ? "Deactivate service" : "Activate service"}
      />
    </li>
  );
}
