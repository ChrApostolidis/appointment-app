"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Tag } from "lucide-react";
import { Button, Input, Textarea } from "@/app/components/ui/ui";
import { Alert, Field } from "@/app/components/ui/extra";
import { Dropdown } from "@/app/components/ui/Menu";
import { Modal } from "@/app/components/ui/Modal";
import { useToast } from "@/app/components/ui/Toast";
import UploadFeature from "@/auth/components/UploadFeature";
import { uploadLogo } from "@/auth/utils/uploadLogo";
import { categories } from "@/app/registerForms/data";
import { FullProviderData, updateProviderProfile } from "../actions/profileActions";

const professionOptions = categories.map((c) => ({ value: c.name, label: c.name }));

export default function EditProviderProfile({ provider }: { provider: FullProviderData }) {
  const toast = useToast();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [profession, setProfession] = useState(provider.serviceCategory);
  const [file, setFile] = useState<File>();
  const [fileUrl, setFileUrl] = useState<string>();
  const [coverFile, setCoverFile] = useState<File>();
  const [coverFileUrl, setCoverFileUrl] = useState<string>();
  const [coverRemoved, setCoverRemoved] = useState(false);

  const clearFile = () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFile(undefined);
    setFileUrl(undefined);
  };

  const clearCoverFile = () => {
    if (coverFileUrl) URL.revokeObjectURL(coverFileUrl);
    setCoverFile(undefined);
    setCoverFileUrl(undefined);
  };

  const open = () => {
    setProfession(provider.serviceCategory);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setError(null);
    setStatus(null);
    clearFile();
    clearCoverFile();
    setCoverRemoved(false);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const values = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      businessName: String(form.get("businessName") ?? "").trim(),
      serviceCategory: profession,
      description: String(form.get("description") ?? "").trim(),
      location: String(form.get("location") ?? "").trim(),
    };

    startTransition(async () => {
      setError(null);
      if (file || coverFile) setStatus("Uploading…");
      const [logo, newCover] = await Promise.all([
        file ? uploadLogo(file) : undefined,
        coverFile ? uploadLogo(coverFile) : undefined,
      ]);
      const failed = [logo, newCover].find((upload) => upload && "error" in upload);
      if (failed && "error" in failed) {
        setStatus(null);
        setError(failed.error);
        return;
      }

      setStatus("Saving…");
      // Left out keeps the current cover, null removes it.
      const cover = newCover ?? (coverRemoved ? null : undefined);
      const res = await updateProviderProfile({ ...values, logo, cover });
      setStatus(null);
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
    <>
      <Button size="xs" icon={Pencil} onClick={open}>
        Edit profile
      </Button>

      <Modal
        open={isOpen}
        onClose={close}
        title="Edit profile"
        footer={
          <>
            <Button onClick={close} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="edit-provider-profile" disabled={isPending}>
              {isPending ? status ?? "Saving…" : "Save changes"}
            </Button>
          </>
        }
      >
        <form id="edit-provider-profile" className="space-y-4" onSubmit={onSubmit}>
          {error && <Alert variant="danger">{error}</Alert>}

          <UploadFeature
            currentUrl={provider.logoUrl}
            file={file}
            fileUrl={fileUrl}
            onFileSelect={(selected) => {
              if (fileUrl) URL.revokeObjectURL(fileUrl);
              setFile(selected);
              setFileUrl(URL.createObjectURL(selected));
            }}
            onRemove={clearFile}
            disabled={isPending}
            busyLabel={isPending && file ? status ?? undefined : undefined}
          />

          <UploadFeature
            kind="cover"
            currentUrl={coverRemoved ? null : provider.coverUrl}
            onRemoveCurrent={() => setCoverRemoved(true)}
            file={coverFile}
            fileUrl={coverFileUrl}
            onFileSelect={(selected) => {
              if (coverFileUrl) URL.revokeObjectURL(coverFileUrl);
              setCoverFile(selected);
              setCoverFileUrl(URL.createObjectURL(selected));
            }}
            onRemove={clearCoverFile}
            disabled={isPending}
            busyLabel={isPending && coverFile ? status ?? undefined : undefined}
          />

          <Field label="Business name" htmlFor="edit-businessName">
            <Input
              id="edit-businessName"
              name="businessName"
              type="text"
              defaultValue={provider.businessName}
              autoComplete="organization"
              maxLength={100}
              required
            />
          </Field>

          <Field label="Profession" htmlFor="edit-profession">
            <Dropdown
              id="edit-profession"
              value={profession}
              onChange={(v) => setProfession(v ?? provider.serviceCategory)}
              options={professionOptions}
              placeholder="Select a profession"
              fullWidth
              size="md"
              icon={Tag}
              searchable
            />
          </Field>

          <Field label="Description" help="Up to 250 characters." htmlFor="edit-description">
            <Textarea
              id="edit-description"
              name="description"
              defaultValue={provider.description ?? ""}
              rows={4}
              maxLength={250}
              required
            />
          </Field>

          <Field label="Location" help="Your city, for example Thessaloniki, Greece." htmlFor="edit-location">
            <Input
              id="edit-location"
              name="location"
              type="text"
              defaultValue={provider.location}
              autoComplete="address-level2"
              maxLength={100}
              required
            />
          </Field>

          <div className="border-t border-border pt-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-subtle">Account</h3>
            <div className="space-y-4">
              <Field label="Your name" htmlFor="edit-name">
                <Input
                  id="edit-name"
                  name="name"
                  type="text"
                  defaultValue={provider.name}
                  autoComplete="name"
                  maxLength={50}
                  required
                />
              </Field>
              <Field label="Email" htmlFor="edit-email">
                <Input
                  id="edit-email"
                  name="email"
                  type="email"
                  defaultValue={provider.email}
                  autoComplete="email"
                  required
                />
              </Field>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
