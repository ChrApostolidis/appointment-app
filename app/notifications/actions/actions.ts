"use server";

import { and, desc, eq, isNull, lte } from "drizzle-orm";
import { getCurrentUser } from "@/auth/currentUser";
import { db } from "@/drizzle/db";
import { appoinmentsTable, logoInfoTable, notificationsTable, ProviderTable } from "@/drizzle/schema";
import { NOTIFICATIONS_LIMIT, type NotificationItem } from "../schema";

/** The signed in user's latest notifications. Opening the list marks them, and any older ones, as read. */
export async function openNotifications(): Promise<NotificationItem[]> {
  const user = await getCurrentUser();
  if (!user) return [];

  try {
    const rows = await db
      .select({
        id: notificationsTable.id,
        type: notificationsTable.type,
        actorName: notificationsTable.actorName,
        actorId: notificationsTable.actorId,
        actorLogoUrl: logoInfoTable.logoUrl,
        bookingStatus: appoinmentsTable.status,
        serviceName: notificationsTable.serviceName,
        startAt: notificationsTable.startAt,
        stars: notificationsTable.stars,
        createdAt: notificationsTable.createdAt,
        readAt: notificationsTable.readAt,
      })
      .from(notificationsTable)
      .leftJoin(appoinmentsTable, eq(notificationsTable.appointmentId, appoinmentsTable.id))
      .leftJoin(ProviderTable, eq(notificationsTable.actorId, ProviderTable.userId))
      .leftJoin(logoInfoTable, eq(ProviderTable.logoId, logoInfoTable.logoId))
      .where(eq(notificationsTable.userId, user.id))
      .orderBy(desc(notificationsTable.createdAt), desc(notificationsTable.id))
      .limit(NOTIFICATIONS_LIMIT);

    if (rows.length > 0) {
      await db
        .update(notificationsTable)
        .set({ readAt: new Date() })
        .where(
          and(
            eq(notificationsTable.userId, user.id),
            isNull(notificationsTable.readAt),
            // One that arrived after the list was read hasn't been seen, so it stays unread.
            lte(notificationsTable.createdAt, rows[0].createdAt)
          )
        );
    }

    return rows.map(({ readAt, ...row }) => ({ ...row, isNew: readAt === null }));
  } catch (err) {
    console.error("Failed to load notifications:", err);
    throw new Error("Could not load notifications");
  }
}
