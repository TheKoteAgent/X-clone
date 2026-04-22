import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useConvexAuth } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { styles } from "../../styles/notifications.styles";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import { COLORS } from "../../constants/theme";
import Loader from "../../components/Loader";

export default function NotificationsScreen() {
  const { isAuthenticated } = useConvexAuth();

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>
        <View style={styles.centered}>
          <Text style={styles.centeredText}>Please sign in to view notifications</Text>
        </View>
      </View>
    );
  }

  // Only call query when authenticated
  const notificationsData = useQuery(api.notifications.getNotifications);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "like":
        return "heart";
      case "comment":
        return "chatbubble";
      case "follow":
        return "person-add";
      default:
        return "notifications";
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "like":
        return COLORS.primary;
      case "comment":
        return "#3B82F6";
      case "follow":
        return "#8B5CF6";
      default:
        return COLORS.grey;
    }
  };

  const getNotificationText = (notification: any) => {
    const senderName = notification.sender?.username || "Someone";

    switch (notification.type) {
      case "like":
        return `${senderName} liked your post`;
      case "comment":
        return `${senderName} commented: "${notification.comment?.content || ""}"`;
      case "follow":
        return `${senderName} started following you`;
      default:
        return `${senderName} interacted with your post`;
    }
  };

  const renderNotification = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.notificationItem}
      onPress={() => {
        // Тут можна додати навігацію до посту
        Alert.alert("Notification", getNotificationText(item));
      }}
    >
      <View style={styles.avatarContainer}>
        <Image source={item.sender?.image} style={styles.avatar} />
        <View
          style={[
            styles.iconBadge,
            { backgroundColor: getNotificationColor(item.type) },
          ]}
        >
          <Ionicons
            name={getNotificationIcon(item.type)}
            size={12}
            color={COLORS.white}
          />
        </View>
      </View>

      <View style={styles.notificationContent}>
        <Text style={styles.notificationText}>
          {getNotificationText(item)}
        </Text>
        <Text style={styles.notificationTime}>
          {formatDistanceToNow(item._creationTime, { addSuffix: true })}
        </Text>
      </View>

      {item.post?.imageUrl && (
        <Image source={item.post.imageUrl} style={styles.postImage} />
      )}
    </TouchableOpacity>
  );

  if (notificationsData === undefined) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>
        <Loader />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
      </View>

      {notificationsData.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.centeredText}>No notifications yet</Text>
          <Text style={styles.centeredSubtext}>
            When someone likes or comments on your posts, you'll see it here
          </Text>
        </View>
      ) : (
        <FlatList
          data={notificationsData}
          keyExtractor={(item) => item._id}
          renderItem={renderNotification}
          style={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}