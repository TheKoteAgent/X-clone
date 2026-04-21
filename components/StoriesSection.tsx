import { View, ScrollView, StyleSheet } from "react-native";
import { STORIES } from "../constants/mock-data";
import Story from "./Story";
import { COLORS } from "../constants/theme";

export default function StoriesSection() {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.storiesContainer}
      >
        {STORIES.map((story) => (
          <Story key={story.id} story={story} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.surface,
  },
  storiesContainer: {
    paddingHorizontal: 12,
  },
});
