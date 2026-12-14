"use client";

import { Briefcase, Plus } from "lucide-react";
import { Service } from "@/drizzle/schema";
import { Button, EmptyState } from "@/app/components/ui/ui";
import ServicesCard from "./ServicesCard";

type ServicesListProps = {
  services: Service[];
  onEdit: (service: Service) => void;
  onAdd: () => void;
};

export default function ServicesList({ services, onEdit, onAdd }: ServicesListProps) {
  if (services.length === 0) {
    return (
      <div className="rounded-md border border-border bg-surface">
        <EmptyState
          icon={Briefcase}
          title="No services yet"
          text="Add your first service to let clients know what you offer."
          action={
            <Button variant="primary" icon={Plus} onClick={onAdd}>
              Add service
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <ul className="rounded-md border border-border bg-surface">
      {services.map((service) => (
        <ServicesCard key={service.id} service={service} onEdit={onEdit} />
      ))}
    </ul>
  );
}
