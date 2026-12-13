"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { userType } from "../registerForms/components/LockedRegisterForm";
import { cx } from "./ui/ui";
import { isActive, topLinks } from "./shell/nav";

/** Top bar links for the current role. Active link gets the tinted fill. */
export default function NavMenu({ user }: { user: userType | null }) {
  const pathname = usePathname();
  const links = topLinks(user?.role);
  if (links.length === 0) return null;

  return (
    <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
      {links.map(({ name, href, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex h-8 items-center gap-2 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors",
              active
                ? "bg-primary-muted text-primary"
                : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
