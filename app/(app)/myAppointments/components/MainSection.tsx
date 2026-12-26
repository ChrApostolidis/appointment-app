"use client";

import BookingFilter from "../components/BookingFilter";
import AppointmentCard from "../components/AppointmentCard";
import {
  AppointmentStatusTab,
  Bookings,
  ProviderBookings,
  StatusCounts,
} from "../actions/actions";
import type { MyRating } from "@/app/(app)/ratings/schema";
import { userType } from "@/app/registerForms/components/LockedRegisterForm";
import ProviderAppointmentCard from "./ProviderAppointmentCard";
import { Pagination } from "@/app/components/ui/Pagination";
import { EmptyState, Panel } from "@/app/components/ui/ui";
import { CalendarX2 } from "lucide-react";

const EMPTY_STATE_COPY: Record<
  AppointmentStatusTab,
  { title: string; subtitle: string }
> = {
  All: {
    title: "No appointments yet",
    subtitle: "Once bookings are made they'll appear here.",
  },
  Pending: {
    title: "No pending bookings",
    subtitle: "You're all caught up, nothing is waiting for review.",
  },
  Upcoming: {
    title: "No upcoming appointments",
    subtitle: "Your schedule is clear right now.",
  },
  Completed: {
    title: "No completed appointments",
    subtitle: "Past appointments will appear here once they're done.",
  },
  Cancelled: {
    title: "No cancelled appointments",
    subtitle: "Anything cancelled will be archived here.",
  },
};

export default function MainSection({
  bookings,
  user,
  currentTab,
  currentPage,
  pageSize,
  totalCount,
  statusCounts,
  myRatings,
}: {
  bookings: Bookings[] | ProviderBookings[];
  user: userType;
  currentTab: AppointmentStatusTab;
  currentPage: number;
  pageSize: number;
  totalCount: number;
  statusCounts: StatusCounts;
  /** The customer's ratings by provider id. */
  myRatings?: Record<string, MyRating>;
}) {
  const emptyCopy = EMPTY_STATE_COPY[currentTab];

  return (
    <div>
      <BookingFilter currentTab={currentTab} statusCounts={statusCounts} />

      {bookings.length > 0 ? (
        <>
          <div className="flex flex-col gap-3">
            {bookings.map((booking) =>
              user.role === "user" ? (
                <AppointmentCard
                  key={booking.appointmentId}
                  bookings={booking as Bookings}
                  rating={
                    myRatings
                      ? (myRatings[(booking as Bookings).providerId] ?? null)
                      : undefined
                  }
                />
              ) : (
                <ProviderAppointmentCard
                  key={booking.appointmentId}
                  bookings={booking as ProviderBookings}
                />
              ),
            )}
          </div>

          {totalCount > pageSize && (
            <div className="mt-6">
              <Pagination
                page={currentPage}
                pageSize={pageSize}
                totalCount={totalCount}
                className="w-full"
              />
            </div>
          )}
        </>
      ) : (
        <Panel>
          <EmptyState
            icon={CalendarX2}
            title={emptyCopy.title}
            text={emptyCopy.subtitle}
          />
        </Panel>
      )}
    </div>
  );
}
