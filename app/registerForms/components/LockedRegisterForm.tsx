import { Lock } from "lucide-react";
import { Field } from "@/app/components/ui/extra";
import { Input } from "@/app/components/ui/ui";

export interface userType {
  name: string;
  email: string;
  role: "user" | "provider" | "admin";
  id: string;
  isProfileComplete: string;
  logoUrl?: string | null;
}

function LockedField({
  id,
  label,
  type,
  value,
  autoComplete,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  autoComplete: string;
}) {
  return (
    <Field label={label} help="From your account. You can't change it here." htmlFor={id}>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={type}
          value={value}
          autoComplete={autoComplete}
          disabled
          readOnly
          className="pr-9"
        />
        <Lock
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-subtle"
          aria-hidden
        />
      </div>
    </Field>
  );
}

export default function LockedRegisterForm({ user }: { user: userType }) {
  return (
    <div className="space-y-4">
      <h2 className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Lock className="h-4 w-4 text-subtle" aria-hidden />
        Account information
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <LockedField id="locked-name" label="Full name" type="text" value={user?.name ?? ""} autoComplete="name" />
        <LockedField id="locked-email" label="Email address" type="email" value={user?.email ?? ""} autoComplete="email" />
      </div>
    </div>
  );
}
