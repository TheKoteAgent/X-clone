import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { useAuth } from "@clerk/clerk-expo";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { styles } from "../../styles/feed.styles";
import StoriesSection from "../../components/StoriesSection";
import Post from "../../components/Post";
import Loader from "../../components/Loader";

export default function HomeScreen() {
  const { signOut } = useAuth();
  const posts = useQuery(api.posts.getPosts);

  // Get current user info
  const currentUser = useQuery(api.users.getAuthenticatedUser);

  const renderPost = ({ item }: { item: any }) => (
    <Post post={item} currentUserId={currentUser?._id} />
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

  if (posts === undefined) {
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
        data={posts}
        keyExtractor={(item) => item._id}
        renderItem={renderPost}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
