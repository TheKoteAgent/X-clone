import { View, Text, FlatList, TouchableOpacity, Alert } from "react-native";
import { useConvexAuth } from "convex/react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { styles } from "../../styles/bookmarks.styles";
import { Image } from "expo-image";
import Loader from "../../components/Loader";
import { COLORS } from "../../constants/theme";

export default function BookmarksScreen() {
  const { isAuthenticated } = useConvexAuth();

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Bookmarks</Text>
        </View>
        <View style={styles.centered}>
          <Text style={styles.centeredText}>Please sign in to view bookmarks</Text>
        </View>
      </View>
    );
  }

  // Only call query when authenticated
  const posts = useQuery(api.bookmarks.getBookmarkedPosts);

  const renderPost = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.gridItem}
      onPress={() => {
        // Тут можна додати перегляд посту
        Alert.alert("Post", item.caption || "No caption");
      }}
    >
      {item.imageUrl ? (
        <Image source={item.imageUrl} style={styles.postImage} />
      ) : (
        <View style={styles.postImage}>
          <Text style={styles.placeholderText}>📷</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (posts === undefined) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Bookmarks</Text>
        </View>
        <Loader />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bookmarks</Text>
      </View>

      {posts.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.centeredText}>No bookmarks yet</Text>
          <Text style={styles.centeredSubtext}>
            Save posts to see them here
          </Text>
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item?._id || ''}
          renderItem={renderPost}
          numColumns={3}
          contentContainerStyle={styles.gridContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
