import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Values copied from the design-preview shell (app/design-preview/_components/PreviewShell.tsx):
// the shell's <main> uses "mx-auto w-full max-w-6xl px-4 py-6 lg:px-6", which book and appointments inherit.
// The profile form (app/design-preview/profile/page.tsx) narrows to max-w-3xl, so "narrow" covers forms.
const sizes = {
  default: "max-w-6xl",
  narrow: "max-w-3xl",
} as const;

export type PageContainerProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  size?: keyof typeof sizes;
};

export function PageContainer({ children, className, as: Tag = "main", size = "default" }: PageContainerProps) {
  return (
    <Tag className={cn("mx-auto w-full px-4 py-6 lg:px-6", sizes[size], className)}>{children}</Tag>
  );
}
