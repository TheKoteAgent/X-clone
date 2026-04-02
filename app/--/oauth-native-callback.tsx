import { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "@clerk/clerk-expo";

export default function OAuthCallback() {
    const { isLoaded, isSignedIn } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isLoaded) {
            if (isSignedIn) {
                router.replace("/(tabs)");
            } else {
                router.replace("/(auth)/login");
            }
        }
    }, [isLoaded, isSignedIn, router]);

    return null; // This screen doesn't render anything
}
