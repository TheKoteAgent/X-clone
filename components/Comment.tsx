import { View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { COLORS } from "../constants/theme";
import { formatDistanceToNow } from "date-fns";

interface CommentProps {
  comment: {
    _id: string;
    content: string;
    _creationTime: number;
    author: {
      username: string;
      image: string;
    };
  };
}

export default function Comment({ comment }: CommentProps) {
  return (
    <View style={styles.commentContainer}>
      <Image source={comment.author.image} style={styles.commentAvatar} />
      <View style={styles.commentContent}>
        <Text style={styles.commentUsername}>{comment.author.username}</Text>
        <Text style={styles.commentText}>{comment.content}</Text>
        <Text style={styles.commentTimestamp}>
          {formatDistanceToNow(comment._creationTime, { addSuffix: true })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  commentContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  commentContent: {
    flex: 1,
  },
  commentUsername: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.white,
    marginBottom: 4,
  },
  commentText: {
    fontSize: 14,
    color: COLORS.white,
    marginBottom: 4,
  },
  commentTimestamp: {
    fontSize: 12,
    color: COLORS.grey,
  },
});
