"use client";

import { useState, useTransition } from "react";
import { Pencil } from "lucide-react";
import {
  Avatar,
  Button,
  Input,
  Panel,
  PanelHeader,
  PanelRow,
} from "@/app/components/ui/ui";
import { Field, Alert } from "@/app/components/ui/extra";
import { notFound } from "next/navigation";
import { userType } from "@/app/registerForms/components/LockedRegisterForm";
import { Modal } from "@/app/components/ui/Modal";
import { useToast } from "@/app/components/ui/Toast";
import { updateCustomerProfile } from "../actions/profileActions";
import AppearancePanel from "./AppearancePanel";

type CustomerProfileProps = {
  customer: {
    name: string;
    email: string;
    interests: string | null;
    createdAt: Date;
  };
  currentUser: userType;
};

export default function CustomerProfile({
  customer,
  currentUser,
}: CustomerProfileProps) {
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!customer) return notFound();
  if (!currentUser) return notFound();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const rawName = (formData.get("name") as string).trim();
    const rawEmail = (formData.get("email") as string).trim();
    const userId = currentUser?.id;

    if (!userId) {
      setError("You must be logged in to update your profile");
      return;
    }

    const name = rawName || customer.name;
    const email = rawEmail || customer.email;

    if (name === customer.name && email === customer.email) {
      setError("No changes made");
      return;
    }

    startTransition(() => {
      updateCustomerProfile({
        name,
        email,
        userId,
      }).then((res) => {
        if (res?.error) {
          setError(res.error);
        } else {
          setIsOpen(false);
          setError(null);
          toast({ variant: "success", title: "Profile updated" });
        }
      });
    });
  };

  return (
    <div className="space-y-5">
    <Panel>
      <PanelHeader
        title="Profile"
        action={
          <Button
            size="xs"
            icon={Pencil}
            onClick={() => {
              setIsOpen(true);
              setError(null);
            }}
          >
            Edit profile
          </Button>
        }
      />
      <PanelRow label="Photo">
        <Avatar name={customer.name} size="lg" />
      </PanelRow>
      <PanelRow label="Full name">
        <span className="text-sm text-foreground md:text-right">
          {customer.name ?? "Customer Name"}
        </span>
      </PanelRow>
      <PanelRow label="Email">
        <span className="text-sm text-foreground break-all md:text-right">
          {customer.email ?? "Customer Email"}
        </span>
      </PanelRow>
      <PanelRow label="Location">
        <span className="text-sm text-foreground md:text-right">
          Thessaloniki
        </span>
      </PanelRow>
      <PanelRow label="Member since">
        <span className="text-sm text-foreground md:text-right">
          {new Date(customer.createdAt).getFullYear()}
        </span>
      </PanelRow>

      <Modal
        open={isOpen}
        onClose={() => {
          setIsOpen(false);
          setError(null);
        }}
        title="Edit profile"
        footer={
          <Button
            variant="primary"
            type="submit"
            form="edit-customer-profile"
            disabled={isPending}
          >
            {isPending ? "Updating..." : "Update changes"}
          </Button>
        }
      >
        <form
          id="edit-customer-profile"
          className="space-y-4"
          onSubmit={onSubmit}
        >
          {error && <Alert variant="danger">{error}</Alert>}
          <Field label="Name" htmlFor="profile-name">
            <Input
              id="profile-name"
              type="text"
              name="name"
              placeholder={customer.name}
              autoComplete="name"
            />
          </Field>
          <Field label="Email" htmlFor="profile-email">
            <Input
              id="profile-email"
              type="email"
              name="email"
              placeholder={customer.email}
              autoComplete="email"
            />
          </Field>
        </form>
      </Modal>
    </Panel>
    <AppearancePanel />
    </div>
  );
}
