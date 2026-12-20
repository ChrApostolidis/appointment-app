import { format } from "date-fns";
import Footer from "./components/Footer";
import Header from "./components/Header";
import AutomationSection from "./marketingPageComponents/AutomationSection";
import BookingSection from "./marketingPageComponents/BookingSection";
import { demoEmails } from "./marketingPageComponents/demoEmails";
import EmailsSection from "./marketingPageComponents/EmailsSection";
import FeaturesSection from "./marketingPageComponents/FeaturesSection";
import HeroSection from "./marketingPageComponents/HeroSection";
import { getCurrentUser } from "@/auth/currentUser";
import { homePath } from "@/auth/homePath";
import { getUserLogoUrl } from "@/auth/userLogo";
import { addDaysToKey, todayKey, weekdayOfKey } from "@/lib/appTime";

export default async function Home() {
  const currentUser = await getCurrentUser({ withFullUser: true });
  const logoUrl = currentUser?.role === "provider" ? await getUserLogoUrl(currentUser.id) : null;
  const user = currentUser && { name: currentUser.name, home: homePath(currentUser) };

  // The demo week starts tomorrow and is closed on Sunday
  const today = todayKey();
  const keys = Array.from({ length: 7 }, (_, i) => addDaysToKey(today, i + 1));
  const isOpen = (key: string) => weekdayOfKey(key) !== "sunday";
  const days = keys.map((key) => {
    const d = new Date(`${key}T12:00:00`);
    return { value: format(d, "EEE d MMM"), weekday: format(d, "EEE"), date: format(d, "d"), closed: !isOpen(key) };
  });
  const bookingDay = keys.find(isOpen)!;

  return (
    <div className="bg-background">
      <Header user={currentUser && { ...currentUser, logoUrl }} />
      <HeroSection user={user} days={days} />
      <FeaturesSection today={today} bookingDay={bookingDay} />
      <EmailsSection emails={await demoEmails({ today, bookingDay })} />
      <BookingSection today={today} />
      <AutomationSection />
      <Footer user={user} />
    </div>
  );
}
