import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Генерація URL для завантаження файлу
export const generateUploadUrl = mutation(async (ctx) => {
  // Перевірка автентифікації
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthorized");

  // Генерація підписаного URL (дійсний ~1 годину)
  return await ctx.storage.generateUploadUrl();
});

// Створення посту в базі даних
export const createPost = mutation({
  args: {
    caption: v.optional(v.string()),    // Текст твіту (необов'язковий)
    storageId: v.id("_storage"),        // ID файлу в Storage
  },
  handler: async (ctx, args) => {
    // 1. Перевірка автентифікації
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    // 2. Пошук користувача в БД
    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!currentUser) throw new Error("User not found");

    // 3. Отримання публічного URL зображення
    const imageUrl = await ctx.storage.getUrl(args.storageId);
    if (!imageUrl) throw new Error("Image URL not found");

    // 4. Створення посту
    const postId = await ctx.db.insert("posts", {
      userId: currentUser._id,
      imageUrl,
      storageId: args.storageId,
      caption: args.caption,
      likes: 0,
      comments: 0,
    });

    // 5. Оновлення лічильника постів користувача
    await ctx.db.patch(currentUser._id, {
      posts: currentUser.posts + 1,
    });

    return postId;
  },
});

// Отримання постів для головної сторінки
export const getPosts = query(async (ctx) => {
  // Перевірка автентифікації
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Unauthorized");

  // Отримання поточного користувача
  const currentUser = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
    .first();
  if (!currentUser) throw new Error("User not found");

  // Отримання постів з авторами
  const posts = await ctx.db.query("posts").order("desc").collect();

  // Збагачення постів інформацією про автора та лайки
  const postsWithMeta = await Promise.all(
    posts.map(async (post) => {
      const author = await ctx.db.get(post.userId);
      if (!author) throw new Error("Author not found");

      // Перевірка чи лайкнув поточний користувач
      const isLiked = !!(await ctx.db
        .query("likes")
        .withIndex("by_both", (q) =>
          q.eq("userId", currentUser._id).eq("postId", post._id)
        )
        .first());

      // Перевірка чи в закладках
      const isBookmarked = !!(await ctx.db
        .query("bookmarks")
        .withIndex("by_both", (q) =>
          q.eq("userId", currentUser._id).eq("postId", post._id)
        )
        .first());

      return {
        ...post,
        author,
        isLiked,
        isBookmarked,
      };
    })
  );

  return postsWithMeta;
});

// Функціонал лайків
export const toggleLike = mutation({
  args: {
    postId: v.id("posts"),
  },
  handler: async (ctx, args) => {
    // Отримання аутентифікованого користувача
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .first();
    if (!currentUser) throw new Error("User not found");

    // Пошук існуючого лайка
    const existingLike = await ctx.db
      .query("likes")
      .withIndex("by_both", (q) =>
        q.eq("userId", currentUser._id).eq("postId", args.postId)
      )
      .first();

    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");

    if (existingLike) {
      // Видалення лайка
      await ctx.db.delete(existingLike._id);
      await ctx.db.patch(args.postId, { likes: post.likes - 1 });
      return false; // Не лайкнуто
    } else {
      // Додавання лайка
      await ctx.db.insert("likes", {
        userId: currentUser._id,
        postId: args.postId,
      });
      await ctx.db.patch(args.postId, { likes: post.likes + 1 });

      // Створення нотифікації, якщо пост не свій
      if (post.userId !== currentUser._id) {
        await ctx.db.insert("notifications", {
          receiverId: post.userId,
          senderId: currentUser._id,
          type: "like",
          postId: args.postId,
        });
      }

      return true; // Лайкнуто
    }
  },
});

// Видалення посту
export const deletePost = mutation({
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

    // Отримання посту
    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");

    // Перевірка чи користувач є власником посту
    if (post.userId !== currentUser._id) {
      throw new Error("Not authorized");
    }

    // Каскадне видалення: лайки
    const likes = await ctx.db
      .query("likes")
      .withIndex("by_post", (q: any) => q.eq("postId", args.postId))
      .collect();
    for (const like of likes) {
      await ctx.db.delete(like._id);
    }

    // Каскадне видалення: коментарі
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_post", (q: any) => q.eq("postId", args.postId))
      .collect();
    for (const comment of comments) {
      await ctx.db.delete(comment._id);
    }

    // Каскадне видалення: закладки
    const bookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_post", (q: any) => q.eq("postId", args.postId))
      .collect();
    for (const bookmark of bookmarks) {
      await ctx.db.delete(bookmark._id);
    }

    // Каскадне видалення: notifications
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_post", (q: any) => q.eq("postId", args.postId))
      .collect();
    for (const notification of notifications) {
      await ctx.db.delete(notification._id);
    }

    // Видалення файлу зі Storage
    await ctx.storage.delete(post.storageId);

    // Видалення посту
    await ctx.db.delete(args.postId);

    // Оновлення лічильника постів користувача
    await ctx.db.patch(currentUser._id, {
      posts: currentUser.posts - 1,
    });

    return true;
  },
});

// Отримання постів користувача (для профілю)
export const getPostsByUser = query({
  args: {
    userId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    // Якщо userId не передано, отримуємо пости поточного користувача
    let targetUserId;

    if (args.userId) {
      targetUserId = args.userId;
    } else {
      // Отримання поточного користувача
      const identity = await ctx.auth.getUserIdentity();
      if (!identity) throw new Error("Unauthorized");

      const currentUser = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q: any) => q.eq("clerkId", identity.subject))
        .first();
      if (!currentUser) throw new Error("User not found");

      targetUserId = currentUser._id;
    }

    // Отримання постів користувача
    const posts = await ctx.db
      .query("posts")
      .withIndex("by_user", (q: any) => q.eq("userId", targetUserId))
      .order("desc")
      .collect();

    return posts;
  },
});
