import {
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  type LucideIcon,
  Scissors,
  Settings,
  Store,
  User,
} from "lucide-react";
import type { userType } from "../../registerForms/components/LockedRegisterForm";

export type ShellLink = { name: string; href: string; icon: LucideIcon };

const book: ShellLink = { name: "Book", href: "/book", icon: Store };
const myAppointments: ShellLink = { name: "My appointments", href: "/myAppointments", icon: ClipboardList };
const calendar: ShellLink = { name: "Calendar", href: "/calendar", icon: CalendarDays };
const dashboard: ShellLink = { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard };
const services: ShellLink = { name: "Services", href: "/providerServices", icon: Scissors };
export const profileLink: ShellLink = { name: "My Profile", href: "/profile", icon: User };
export const settingsLink: ShellLink = { name: "Settings", href: "/settings", icon: Settings };

type Role = userType["role"] | undefined;

/** Links shown in the top bar. */
export function topLinks(role: Role): ShellLink[] {
  if (role === "user") return [book, myAppointments];
  if (role === "provider") return [dashboard, calendar, services];
  return [];
}

/** Pages that are not in the top bar but stay one click away (account menu, drawer, palette). */
export function moreLinks(role: Role): ShellLink[] {
  if (role === "user") return [calendar];
  if (role === "provider") return [myAppointments];
  return [];
}

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
