"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, PageHeader } from "@/app/components/ui/ui";
import { Service } from "@/drizzle/schema";
import ServicesList from "./ServicesList";
import AddServiceModal from "./AddServiceModal";

type ServicesPageClientProps = {
  services: Service[];
  providerId: string;
};

export default function ServicesPageClient({
  services,
  providerId,
}: ServicesPageClientProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const openAdd = () => setIsAddModalOpen(true);

  return (
    <>
      <PageHeader
        title="Your services"
        subtitle="From here you can manage your services."
        actions={
          <Button variant="primary" icon={Plus} onClick={openAdd}>
            Add service
          </Button>
        }
      />

      <ServicesList
        services={services}
        onEdit={(service) => setEditingService(service)}
        onAdd={openAdd}
      />

      <AddServiceModal
        isOpen={isAddModalOpen || editingService !== null}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingService(null);
        }}
        providerId={providerId}
        editingService={editingService}
      />
    </>
  );
}
