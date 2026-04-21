import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { COLORS } from "../constants/theme";

interface StoryProps {
  story: {
    id: string;
    username: string;
    image: string;
    hasStory: boolean;
  };
}

export default function Story({ story }: StoryProps) {
  return (
    <TouchableOpacity style={styles.storyWrapper}>
      <View style={[styles.storyRing, story.hasStory && styles.storyRingActive]}>
        <Image source={story.image} style={styles.storyImage} />
      </View>
      <Text style={styles.storyUsername} numberOfLines={1}>
        {story.username}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  storyWrapper: {
    alignItems: "center",
    width: 64,
    marginRight: 12,
  },
  storyRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    padding: 2,
    backgroundColor: COLORS.background,
  },
  storyRingActive: {
    backgroundColor: COLORS.primary,
  },
  storyImage: {
    width: "100%",
    height: "100%",
    borderRadius: 30,
  },
  storyUsername: {
    fontSize: 12,
    color: COLORS.white,
    textAlign: "center",
    marginTop: 6,
  },
} as any);
