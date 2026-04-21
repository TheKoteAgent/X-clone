import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Переключення закладки
export const toggleBookmark = mutation({
  args: {
    postId: v.id("posts"),
  },
  handler: async (ctx, args) => {
    // Отримання аутентифікованого користувача
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q: any) => q.eq("clerkId", identity.subject))
      .first();
    if (!currentUser) throw new Error("User not found");

    // Пошук існуючої закладки
    const existingBookmark = await ctx.db
      .query("bookmarks")
      .withIndex("by_both", (q: any) =>
        q.eq("userId", currentUser._id).eq("postId", args.postId)
      )
      .first();

    if (existingBookmark) {
      // Видалення закладки
      await ctx.db.delete(existingBookmark._id);
      return false; // Не в закладках
    } else {
      // Додавання закладки
      await ctx.db.insert("bookmarks", {
        userId: currentUser._id,
        postId: args.postId,
      });
      return true; // В закладках
    }
  },
});

// Отримання закладених постів користувача
export const getBookmarkedPosts = query({
  handler: async (ctx) => {
    // Отримання аутентифікованого користувача
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q: any) => q.eq("clerkId", identity.subject))
      .first();
    if (!currentUser) throw new Error("User not found");

    // Отримання закладок з постами
    const bookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q: any) => q.eq("userId", currentUser._id))
      .collect();

    // Збагачення закладок інформацією про пости та авторів
    const bookmarkedPosts = await Promise.all(
      bookmarks.map(async (bookmark) => {
        const post = await ctx.db.get(bookmark.postId);
        if (!post) return null;

        const author = await ctx.db.get(post.userId);
        if (!author) return null;

        return {
          ...post,
          author,
          bookmarkId: bookmark._id,
        };
      })
    );

    return bookmarkedPosts.filter(Boolean);
  },
});
