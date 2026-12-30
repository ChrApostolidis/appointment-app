import { lt } from "drizzle-orm";
import { NOTIFICATIONS_KEEP_DAYS } from "@/app/notifications/schema";
import { db } from "@/drizzle/db";
import { notificationsTable, type NewNotification } from "@/drizzle/schema";

/** Best effort, like the emails: a failure is logged and never fails the action that caused it. */
export async function notify(notifications: NewNotification | NewNotification[]) {
  const rows = [notifications].flat();
  if (rows.length === 0) return;
  try {
    await db.insert(notificationsTable).values(rows);
  } catch (err) {
    console.error("Failed to save notifications:", err);
  }
}

export async function deleteOldNotifications() {
  const cutoff = new Date(Date.now() - NOTIFICATIONS_KEEP_DAYS * 24 * 60 * 60 * 1000);
  try {
    await db.delete(notificationsTable).where(lt(notificationsTable.createdAt, cutoff));
  } catch (err) {
    console.error("Failed to delete old notifications:", err);
  }
}
