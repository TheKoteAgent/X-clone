import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { COLORS } from "../constants/theme";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { Id } from "../convex/_generated/dataModel";
import CommentsModal from "./CommentsModal";

interface PostProps {
  post: {
    _id: Id<"posts">;
    imageUrl: string;
    caption?: string;
    likes: number;
    comments: number;
    _creationTime: number;
    author: {
      _id: Id<"users">;
      username: string;
      image: string;
    };
    isLiked: boolean;
    isBookmarked: boolean;
  };
  currentUserId?: Id<"users">;
}

export default function Post({ post, currentUserId }: PostProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [commentsCount, setCommentsCount] = useState(post.comments);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked);

  const toggleLike = useMutation(api.posts.toggleLike);
  const toggleBookmark = useMutation(api.bookmarks.toggleBookmark);
  const deletePost = useMutation(api.posts.deletePost);

  const handleLike = async () => {
    // Оптимістичне оновлення
    const newIsLiked = !isLiked;
    const newLikesCount = newIsLiked ? likesCount + 1 : likesCount - 1;

    setIsLiked(newIsLiked);
    setLikesCount(newLikesCount);

    try {
      await toggleLike({ postId: post._id });
    } catch (error) {
      // Відкат у разі помилки
      setIsLiked(!newIsLiked);
      setLikesCount(likesCount);
      console.error("Error toggling like:", error);
    }
  };

  const handleBookmark = async () => {
    try {
      const result = await toggleBookmark({ postId: post._id });
      setIsBookmarked(result);
    } catch (error) {
      console.error("Error toggling bookmark:", error);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Post",
      "Are you sure you want to delete this post?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deletePost({ postId: post._id });
              // Post will be removed from the list automatically via Convex
            } catch (error) {
              Alert.alert("Error", "Failed to delete post");
              console.error("Error deleting post:", error);
            }
          },
        },
      ]
    );
  };

  const handleCommentsPress = () => {
    setShowCommentsModal(true);
  };

  const handleCommentsAdd = () => {
    setCommentsCount(commentsCount + 1);
  };

  const isOwnPost = currentUserId && post.author._id === currentUserId;

  return (
    <View style={styles.post}>
      {/* Post Header */}
      <View style={styles.postHeader}>
        <View style={styles.authorInfo}>
          <Image source={post.author.image} style={styles.authorAvatar} />
          <Text style={styles.authorUsername}>{post.author.username}</Text>
        </View>
        <TouchableOpacity onPress={isOwnPost ? handleDelete : undefined}>
          <Ionicons
            name={isOwnPost ? "trash-outline" : "ellipsis-horizontal"}
            size={20}
            color={COLORS.grey}
          />
        </TouchableOpacity>
      </View>

      {/* Post Image */}
      <Image source={post.imageUrl} style={styles.postImage} />

      {/* Post Actions */}
      <View style={styles.postActions}>
        <View style={styles.actionsLeft}>
          <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={28}
              color={isLiked ? COLORS.primary : COLORS.white}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCommentsPress}
            style={styles.actionButton}
          >
            <Ionicons name="chatbubble-outline" size={26} color={COLORS.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="paper-plane-outline" size={26} color={COLORS.white} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleBookmark} style={styles.actionButton}>
          <Ionicons
            name={isBookmarked ? "bookmark" : "bookmark-outline"}
            size={26}
            color={COLORS.white}
          />
        </TouchableOpacity>
      </View>

      {/* Post Info */}
      <View style={styles.postInfo}>
        {likesCount > 0 && (
          <Text style={styles.likesText}>
            {likesCount} {likesCount === 1 ? "like" : "likes"}
          </Text>
        )}
        {post.caption && (
          <Text style={styles.captionText}>
            <Text style={styles.captionUsername}>{post.author.username} </Text>
            {post.caption}
          </Text>
        )}
        {commentsCount > 0 && (
          <TouchableOpacity>
            <Text style={styles.commentsText}>
              View all {commentsCount} comments
            </Text>
          </TouchableOpacity>
        )}
        <Text style={styles.timestampText}>
          {formatDistanceToNow(post._creationTime, { addSuffix: true })}
        </Text>
      </View>

      {/* Comments Section - Conditionally Rendered */}
      {commentsCount > 0 && (
        <View style={styles.commentsSection}>
          {/* Here you would map through the comments and render them */}
          <Text style={styles.commentsTitle}>Comments</Text>
          {/* Example comment */}
          <View style={styles.comment}>
            <Text style={styles.commentAuthor}>{post.author.username}</Text>
            <Text style={styles.commentText}>{post.caption}</Text>
          </View>
        </View>
      )}

      {/* Comments Modal */}
      <CommentsModal
        visible={showCommentsModal}
        onClose={() => setShowCommentsModal(false)}
        postId={post._id}
        onCommentsAdd={handleCommentsAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    marginBottom: 16,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  authorInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  authorUsername: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.white,
  },
  postImage: {
    width: "100%",
    aspectRatio: 1,
  },
  postActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionsLeft: {
    flexDirection: "row",
    gap: 16,
  },
  actionButton: {
    padding: 4,
  },
  postInfo: {
    paddingHorizontal: 12,
    gap: 4,
  },
  likesText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.white,
  },
  captionText: {
    fontSize: 14,
    color: COLORS.white,
  },
  captionUsername: {
    fontWeight: "600",
  },
  commentsText: {
    fontSize: 14,
    color: COLORS.grey,
  },
  timestampText: {
    fontSize: 12,
    color: COLORS.grey,
    textTransform: "lowercase",
  },
  commentsSection: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.grey,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.white,
    marginBottom: 8,
  },
  comment: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  commentAuthor: {
    fontWeight: "600",
    color: COLORS.white,
    marginRight: 4,
  },
  commentText: {
    color: COLORS.white,
  },
});
