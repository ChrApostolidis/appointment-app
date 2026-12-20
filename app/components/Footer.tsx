import { Check } from "lucide-react";
import type { SignedInUser } from "@/app/marketingPageComponents/demo";
import ThemeSwitcher from "./shell/ThemeSwitcher";
import { Logo } from "./ui/Logo";
import { ButtonLink } from "./ui/ui";

const GITHUB_URL = "https://github.com/ChrApostolidis/appointment-app";

// The first ones are sections of the home page
const links = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Emails", href: "#emails" },
  { label: "Booking", href: "#booking" },
  { label: "Automation", href: "#automation" },
  { label: "Source code", href: GITHUB_URL },
  { label: "MIT license", href: `${GITHUB_URL}/blob/main/LICENSE` },
];

const doors = [
  {
    title: "I want to book",
    points: ["Ask the AI finder who you need", "Pick a time that’s really free", "Message the provider before you go"],
    action: "Create a customer account",
    href: "/authPage?role=user",
  },
  {
    title: "I take bookings",
    points: ["Set your hours, services and prices", "Confirm bookings as they come in", "See your week and your revenue in one place"],
    action: "Create a provider account",
    href: "/authPage?role=provider",
  },
];

/** The page ends with the choice people make at sign up: book, or take bookings. */
export default function Footer({ user }: { user: SignedInUser | null }) {
  return (
    <footer>
      <div className="mx-auto max-w-6xl px-4 py-20 lg:px-6">
        <h2 className="text-center text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
          Which side <span className="text-primary">are you on?</span>
        </h2>
        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
          {doors.map((d, i) => (
            <div
              key={d.title}
              className={`flex flex-col rounded-xl border p-6 lg:p-8 ${i === 0 ? "border-primary/40 bg-primary-muted" : "border-border bg-surface"}`}
            >
              <h3 className="text-2xl font-semibold text-foreground">{d.title}</h3>
              <ul className="mt-5 space-y-3">
                {d.points.map((p) => (
                  <li key={p} className="flex gap-3 text-foreground">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    {p}
                  </li>
                ))}
              </ul>
              {!user && (
                <div className="mt-auto pt-8">
                  <ButtonLink href={d.href} variant={i === 0 ? "primary" : "default"} className="w-full sm:w-auto">
                    {d.action}
                  </ButtonLink>
                </div>
              )}
            </div>
          ))}
        </div>
        {user && (
          <div className="mt-8 text-center">
            <ButtonLink href={user.home} variant="primary">
              Continue to the app
            </ButtonLink>
          </div>
        )}
      </div>
      <div className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-8 lg:px-6">
          <div className="flex items-center justify-between gap-4">
            <Logo className="h-5 w-auto text-foreground" />
            <ThemeSwitcher compact id="footer-theme" />
          </div>
          <div className="mt-6 flex flex-col gap-4 text-sm md:flex-row md:items-center md:justify-between">
            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">
              {links.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {label}
                </a>
              ))}
            </nav>
            <span className="shrink-0 text-muted-foreground">© {new Date().getFullYear()} AppointMe</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
