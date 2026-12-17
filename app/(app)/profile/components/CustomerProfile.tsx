"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import { Modal } from "@/app/components/ui/Modal";
import { useToast } from "@/app/components/ui/Toast";
import { updateCustomerProfile } from "../actions/profileActions";

type CustomerProfileProps = {
  customer: {
    name: string;
    email: string;
    interests: string | null;
    location: string;
    createdAt: Date;
  };
};

export default function CustomerProfile({ customer }: CustomerProfileProps) {
  const toast = useToast();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const close = () => {
    setIsOpen(false);
    setError(null);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const values = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      location: String(form.get("location") ?? "").trim(),
    };

    if (
      values.name === customer.name &&
      values.email === customer.email &&
      values.location === customer.location
    ) {
      close();
      return;
    }

    startTransition(async () => {
      const res = await updateCustomerProfile(values);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      close();
      toast({ variant: "success", title: "Profile updated" });
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <Panel>
        <PanelHeader
          title="Profile"
          action={
            <Button size="xs" icon={Pencil} onClick={() => setIsOpen(true)}>
              Edit profile
            </Button>
          }
        />
        <PanelRow label="Photo">
          <Avatar name={customer.name} size="lg" />
        </PanelRow>
        <PanelRow label="Full name">
          <span className="text-sm text-foreground md:text-right">{customer.name}</span>
        </PanelRow>
        <PanelRow label="Email">
          <span className="text-sm text-foreground break-all md:text-right">{customer.email}</span>
        </PanelRow>
        <PanelRow label="Location">
          <span className="text-sm text-foreground md:text-right">{customer.location}</span>
        </PanelRow>
        <PanelRow label="Member since">
          <span className="text-sm text-foreground md:text-right">
            {new Date(customer.createdAt).getFullYear()}
          </span>
        </PanelRow>
      </Panel>

      <Modal
        open={isOpen}
        onClose={close}
        title="Edit profile"
        footer={
          <>
            <Button onClick={close} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="edit-customer-profile" disabled={isPending}>
              {isPending ? "Saving…" : "Save changes"}
            </Button>
          </>
        }
      >
        <form id="edit-customer-profile" className="space-y-4" onSubmit={onSubmit}>
          {error && <Alert variant="danger">{error}</Alert>}
          <Field label="Full name" htmlFor="profile-name">
            <Input
              id="profile-name"
              name="name"
              type="text"
              defaultValue={customer.name}
              autoComplete="name"
              maxLength={50}
              required
            />
          </Field>
          <Field label="Email" htmlFor="profile-email">
            <Input
              id="profile-email"
              name="email"
              type="email"
              defaultValue={customer.email}
              autoComplete="email"
              required
            />
          </Field>
          <Field label="Location" help="Your city, for example Thessaloniki, Greece." htmlFor="profile-location">
            <Input
              id="profile-location"
              name="location"
              type="text"
              defaultValue={customer.location}
              autoComplete="address-level2"
              maxLength={100}
              required
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
