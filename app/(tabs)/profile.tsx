import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useConvexAuth } from "convex/react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { styles } from "../../styles/profile.styles";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@clerk/clerk-expo";
import { useState } from "react";
import { COLORS } from "../../constants/theme";
import Loader from "../../components/Loader";

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const { isAuthenticated } = useConvexAuth();

  // Стан для модальних вікон
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSelectedPost, setShowSelectedPost] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any>(null);

  // Стан для форми редагування
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <View style={styles.centered}>
          <Text style={styles.centeredText}>Please sign in to view your profile</Text>
        </View>
      </View>
    );
  }

  // Only call queries when authenticated
  const userData = useQuery(api.users.getAuthenticatedUser);
  const postsData = useQuery(api.posts.getPostsByUser, {});

  // Мутації
  const updateProfile = useMutation(api.users.updateProfile);

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: () => signOut() },
      ]
    );
  };

  const handleEditProfile = () => {
    if (userData) {
      setEditName(userData.fullname || "");
      setEditBio(userData.bio || "");
    }
    setShowEditModal(true);
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile({
        fullname: editName.trim() || undefined,
        bio: editBio.trim() || undefined,
      });
      setShowEditModal(false);
      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      Alert.alert("Error", "Failed to update profile");
      console.error("Error updating profile:", error);
    }
  };

  const handlePostPress = (post: any) => {
    setSelectedPost(post);
    setShowSelectedPost(true);
  };

  const renderPost = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.gridItem}
      onPress={() => handlePostPress(item)}
    >
      <Image source={item.imageUrl} style={styles.postImage} />
    </TouchableOpacity>
  );

  if (userData === undefined || postsData === undefined) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <Loader />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft} />
        <Text style={styles.headerTitle}>{userData.username}</Text>
        <TouchableOpacity style={styles.headerRight} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Profile Info */}
      <View style={styles.profileInfo}>
        <View style={styles.avatarContainer}>
          <Image source={userData.image} style={styles.avatar} />
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userData.posts}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userData.followers}</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userData.following}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>

        <Text style={styles.name}>{userData.fullname}</Text>
        {userData.bio && <Text style={styles.bio}>{userData.bio}</Text>}

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareButton}>
            <Ionicons name="share-outline" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Posts Grid */}
      <View style={styles.postsGrid}>
        {postsData.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.centeredText}>No posts yet</Text>
            <Text style={styles.centeredSubtext}>
              When you share photos, they will appear here
            </Text>
          </View>
        ) : (
          <FlatList
            data={postsData}
            keyExtractor={(item) => item._id}
            renderItem={renderPost}
            numColumns={3}
            contentContainerStyle={styles.gridContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowEditModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowEditModal(false)}
              >
                <Ionicons name="close" size={24} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.textInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Enter your name"
                placeholderTextColor={COLORS.grey}
                maxLength={50}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Bio</Text>
              <TextInput
                style={styles.textInput}
                value={editBio}
                onChangeText={setEditBio}
                placeholder="Tell us about yourself"
                placeholderTextColor={COLORS.grey}
                multiline
                maxLength={150}
                numberOfLines={3}
              />
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Selected Post Modal */}
      <Modal
        visible={showSelectedPost}
        animationType="fade"
        onRequestClose={() => setShowSelectedPost(false)}
      >
        <View style={styles.selectedPostModal}>
          {selectedPost && (
            <Image source={selectedPost.imageUrl} style={styles.selectedPostImage} />
          )}
          <TouchableOpacity
            style={styles.selectedPostClose}
            onPress={() => setShowSelectedPost(false)}
          >
            <Ionicons name="close" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}