import { CountBadge } from "./ui/extra";

/** Unread message count in the kit's cyan badge, with screen reader text. Renders nothing at 0. */
export default function UnreadBadge({
  count,
  className = "",
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;

  return (
    <span className={`inline-flex ${className}`}>
      <span aria-hidden="true" className="inline-flex">
        <CountBadge count={count} />
      </span>
      <span className="sr-only">
        {`${count} unread ${count === 1 ? "message" : "messages"}`}
      </span>
    </span>
  );
}
