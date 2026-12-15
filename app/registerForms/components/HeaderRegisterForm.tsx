import { PageHeader } from "@/app/components/ui/ui";

export default function HeaderRegisterForm({
  subtitle = "Fill in your business details to get started",
}: {
  subtitle?: string;
}) {
  return <PageHeader title="Complete your registration" subtitle={subtitle} />;
}
