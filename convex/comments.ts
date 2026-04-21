import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Додавання коментаря
export const addComment = mutation({
  args: {
    postId: v.id("posts"),
    content: v.string(),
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

    // Перевірка чи пост існує
    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");

    // Створення коментаря
    const commentId = await ctx.db.insert("comments", {
      userId: currentUser._id,
      postId: args.postId,
      content: args.content,
    });

    // Оновлення лічильника коментарів посту
    await ctx.db.patch(args.postId, { comments: post.comments + 1 });

    // Створення нотифікації, якщо коментар до чужого посту
    if (post.userId !== currentUser._id) {
      await ctx.db.insert("notifications", {
        receiverId: post.userId,
        senderId: currentUser._id,
        type: "comment",
        postId: args.postId,
        commentId,
      });
    }

    return commentId;
  },
});

// Отримання коментарів для посту
export const getComments = query({
  args: {
    postId: v.id("posts"),
  },
  handler: async (ctx, args) => {
    // Отримання коментарів з авторами
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_post", (q: any) => q.eq("postId", args.postId))
      .collect();

    // Збагачення коментарів інформацією про автора
    const commentsWithAuthors = await Promise.all(
      comments.map(async (comment) => {
        const author = await ctx.db.get(comment.userId);
        if (!author) throw new Error("Author not found");

        return {
          ...comment,
          author,
        };
      })
    );

    return commentsWithAuthors;
  },
});
