import { useEffect } from "react";
import { useRouter, useSegments } from "expo-router";
import { useAuth } from "@clerk/clerk-expo";
import { Stack } from "expo-router";

export default function InitialLayout() {
    const { isLoaded, isSignedIn } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (!isLoaded) return;

        const inTabsGroup = segments[0] === "(tabs)";

        if (isSignedIn && !inTabsGroup) {
            router.replace("/(tabs)");
        } else if (!isSignedIn && inTabsGroup) {
            router.replace("/(auth)/login");
        }
    }, [isSignedIn, isLoaded, segments]);

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)/login" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="--/oauth-native-callback" />
        </Stack>
    );
}