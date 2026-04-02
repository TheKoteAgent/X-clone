import { View, Text } from "react-native";
import { COLORS } from "../../constants/theme";

export default function PlaceholderScreen() {
    return (
        <View style={{ flex: 1, backgroundColor: COLORS.background, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ color: COLORS.white }}>Screen Placeholder</Text>
        </View>
    );
}