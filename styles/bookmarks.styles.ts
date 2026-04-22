import { StyleSheet } from "react-native";
import { COLORS } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.surface,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.white,
  },
  postsGrid: {
    flex: 1,
  },
  gridContainer: {
    padding: 1,
  },
  gridItem: {
    flex: 1,
    aspectRatio: 1,
    padding: 1,
    maxWidth: "33.333%",
  },
  postImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    fontSize: 24,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  centeredText: {
    fontSize: 16,
    color: COLORS.grey,
    textAlign: "center",
    marginBottom: 8,
  },
  centeredSubtext: {
    fontSize: 14,
    color: COLORS.grey,
    textAlign: "center",
  },
});
