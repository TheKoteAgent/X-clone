import { query } from "./_generated/server";
import { v } from "convex/values";

// Отримання сповіщень для поточного користувача
export const getNotifications = query(async (ctx) => {
  // Отримання аутентифікованого користувача
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthorized");

  const currentUser = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q: any) => q.eq("clerkId", identity.subject))
    .first();
  if (!currentUser) throw new Error("User not found");

  // Отримання сповіщень з збагаченням даних
  const notifications = await ctx.db
    .query("notifications")
    .withIndex("by_receiver", (q: any) => q.eq("receiverId", currentUser._id))
    .order("desc")
    .collect();

  // Збагачення сповіщень інформацією про sender, post, comment
  const enrichedNotifications = await Promise.all(
    notifications.map(async (notification) => {
      // Отримання інформації про відправника
      const sender = await ctx.db.get(notification.senderId);

      // Отримання інформації про пост (якщо є)
      let post = null;
      if (notification.postId) {
        post = await ctx.db.get(notification.postId);
      }

      // Отримання інформації про коментар (якщо є)
      let comment = null;
      if (notification.commentId) {
        comment = await ctx.db.get(notification.commentId);
      }

      return {
        ...notification,
        sender,
        post,
        comment,
      };
    })
  );

  return enrichedNotifications;
});
