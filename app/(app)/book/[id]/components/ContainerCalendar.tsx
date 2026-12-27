"use client";

import { WorkingHours } from "@/app/(app)/profile/data/hoursData";
import { Calendar } from "@/components/ui/calendar";
import { addMonths, format, startOfMonth, startOfToday } from "date-fns";
import { dateKeyOf } from "@/lib/appTime";
import { weekdayIndex } from "../../utils/helper";
import { AppointmentSlot } from "./ConfirmBookingSection";
import { useEffect, useRef, useState } from "react";
import { fetchDaySlots } from "../daySlots";
import { getNextAvailableSlot } from "../../actions/actions";
import { getProviderClosedDates } from "@/app/(app)/profile/actions/profileActions";

type ContainerCalendarProps = {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  providerId: string;
  workingHours: WorkingHours | undefined;
  setIsLoading: (loading: boolean) => void;
  setAvailableAppointments: (slots: AppointmentSlot[] | null) => void;
  /** Left out, the calendar reads them itself. */
  closedDates?: string[];
  /** The parent already has the times of the first selected date. */
  isPreloaded?: boolean;
};

export default function ContainerCalendar({
  date,
  setDate,
  providerId,
  workingHours,
  setIsLoading,
  setAvailableAppointments,
  closedDates,
  isPreloaded = false,
}: ContainerCalendarProps) {
  const [fetchedClosedDates, setFetchedClosedDates] = useState<string[]>([]);
  const closedDateObjects = (closedDates ?? fetchedClosedDates).map(
    (d) => new Date(d + "T00:00:00")
  );
  const hasClosedDates = closedDates !== undefined;

  useEffect(() => {
    if (hasClosedDates) return;
    getProviderClosedDates(providerId).then(setFetchedClosedDates);
  }, [providerId, hasClosedDates]);

  // Only the newest request may fill in the times.
  const request = useRef<AbortController | null>(null);
  const startRequest = () => {
    request.current?.abort();
    request.current = new AbortController();
    return request.current.signal;
  };

  const fetchAppointments = async (date: Date) => {
    const signal = startRequest();
    setIsLoading(true);
    try {
      const slots = await fetchDaySlots(providerId, format(date, "yyyy-MM-dd"), signal);
      setAvailableAppointments(slots === "Closed" ? null : slots);
    } catch (err) {
      if (signal.aborted) return;
      setAvailableAppointments([]);
      console.log("Error fetching available appointments:", err);
    } finally {
      if (!signal.aborted) setIsLoading(false);
    }
  };

  // On mount: if a date is pre-selected, check availability.
  // If the provider is closed or fully booked that day, fall back to the next available date.
  const checkInitialDate = async (date: Date) => {
    const signal = startRequest();
    setIsLoading(true);
    try {
      let slots = await fetchDaySlots(providerId, format(date, "yyyy-MM-dd"), signal);

      if (slots === "Closed" || slots.length === 0) {
        const nextSlot = await getNextAvailableSlot(providerId);
        if (signal.aborted) return;
        if (nextSlot) {
          const nextKey = dateKeyOf(new Date(nextSlot.startAt));
          setDate(new Date(nextKey + "T00:00:00"));
          slots = await fetchDaySlots(providerId, nextKey, signal);
        } else {
          slots = "Closed";
        }
      }
      setAvailableAppointments(slots === "Closed" ? null : slots);
    } catch (err) {
      if (signal.aborted) return;
      console.error("Error during initial availability check:", err);
      setAvailableAppointments([]);
    } finally {
      if (!signal.aborted) setIsLoading(false);
    }
  };

  useEffect(() => {
    if (date && !isPreloaded) checkInitialDate(date);
    return () => request.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const today = startOfToday();
  // Without an end month the year dropdown stops at December of this year.
  const lastMonth = addMonths(startOfMonth(today), 12);

  if (!workingHours) {
   console.error("Working hours data is missing");  
    return null;
  }

  const disabledDays = Object.entries(workingHours)
    .filter(([, entry]) => entry.enabled === false)
    .map(([day]) => weekdayIndex(day)); // convert day names to (0-6) to pass to the calendar

  return (
    <div className="flex items-center justify-center rounded-md border border-border bg-surface">
      <Calendar
        mode="single"
        selected={date}
        defaultMonth={date}
        onSelect={(selectedDate) => {
          setDate(selectedDate || undefined);
          if (selectedDate) {
            fetchAppointments(selectedDate);
          }
        }}
        disabled={[{ before: today }, { dayOfWeek: disabledDays }, ...closedDateObjects]}
        required={false}
        className="bg-transparent text-foreground"
        captionLayout="dropdown"
        startMonth={startOfMonth(today)}
        endMonth={lastMonth}
      />
    </div>
  );
}
