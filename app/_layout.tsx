import { SafeAreaView } from "react-native-safe-area-context";
import InitialLayout from "../components/InitialLayout";
import ClerkAndConvexProvider from "../providers/ClerkAndConvexProvider";
import { COLORS } from "../constants/theme";

export default function RootLayout() {
    return (
        <ClerkAndConvexProvider>
            <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
                <InitialLayout />
            </SafeAreaView>
        </ClerkAndConvexProvider>
    );
}