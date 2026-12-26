import { ListCardSkeletons } from "@/app/components/ui/ListCard";

/** Skeleton provider cards. */
export default function Loading({
  children,
  count = 4,
}: {
  children?: React.ReactNode;
  count?: number;
}) {
  return <ListCardSkeletons count={count} label={children} />;
}
