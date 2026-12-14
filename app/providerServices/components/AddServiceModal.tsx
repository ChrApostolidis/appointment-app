"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/app/components/ui/Modal";
import { Button, Input, Textarea } from "@/app/components/ui/ui";
import { Field } from "@/app/components/ui/extra";
import { useToast } from "@/app/components/ui/Toast";
import { Service } from "@/drizzle/schema";
import { ServiceFormSchema, ServiceFormValues } from "../schema";
import { createService, updateService } from "../actions/serviceActions";

type AddServiceModalProps = {
  isOpen: boolean;
  onClose: () => void;
  providerId: string;
  editingService: Service | null;
};

// An empty price field starts empty instead of showing 0.
const emptyValues = {
  name: "",
  description: "",
  price: undefined as unknown as number,
};

export default function AddServiceModal({
  isOpen,
  onClose,
  providerId,
  editingService,
}: AddServiceModalProps) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(ServiceFormSchema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingService) {
      reset({
        name: editingService.name,
        description: editingService.description ?? "",
        price: editingService.price,
      });
    } else {
      reset(emptyValues);
    }
  }, [editingService, isOpen, reset]);

  const onSubmit = async (data: ServiceFormValues) => {
    const result = editingService
      ? await updateService(editingService.id, data)
      : await createService(providerId, data);
    if (result.error) {
      toast({ title: result.error, variant: "danger" });
      return;
    }
    toast({
      title: editingService ? "Service updated" : "Service added",
      variant: "success",
    });
    onClose();
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={editingService ? "Edit service" : "Add service"}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Field label="Name *" htmlFor="service-name" error={errors.name?.message}>
          <Input
            id="service-name"
            {...register("name")}
            type="text"
            autoFocus
            placeholder="e.g. Haircut, Consultation"
          />
        </Field>

        <Field label="Description" htmlFor="service-description">
          <Textarea
            id="service-description"
            {...register("description")}
            rows={3}
            placeholder="Briefly describe this service"
            className="resize-none"
          />
        </Field>

        <Field label="Price ($) *" htmlFor="service-price" error={errors.price?.message}>
          <Input
            id="service-price"
            {...register("price", {
              setValueAs: (v) => (v === "" || v == null ? NaN : Number(v)),
            })}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 30"
          />
        </Field>

        <div className="flex justify-end border-t border-border pt-4">
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save service"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
