import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useAuth } from "@clerk/clerk-expo";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { styles } from "../../styles/feed.styles";
import StoriesSection from "../../components/StoriesSection";
import Post from "../../components/Post";
import Loader from "../../components/Loader";

export default function HomeScreen() {
  const { signOut } = useAuth();
  const { isAuthenticated } = useConvexAuth();

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>X</Text>
        </View>
        <View style={styles.centered}>
          <Text style={styles.centeredText}>Please sign in to view posts</Text>
        </View>
      </View>
    );
  }

  // Only call queries when authenticated
  const postsData = useQuery(api.posts.getPosts);
  const userData = useQuery(api.users.getAuthenticatedUser);

  const renderPost = ({ item }: { item: any }) => (
    <Post post={item} currentUserId={userData?._id} />
  );

  const renderHeader = () => (
    <>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>X</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={() => signOut()}>
          <Text style={{ color: "#fff" }}>Logout</Text>
        </TouchableOpacity>
      </View>
      <StoriesSection />
    </>
  );

  if (postsData === undefined) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <Loader />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={postsData}
        keyExtractor={(item) => item._id}
        renderItem={renderPost}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
