import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// Використовуємо useOAuth замість застарілого useSSO
import { useOAuth } from "@clerk/clerk-expo";
import { COLORS } from "../../constants/theme";

export default function LoginScreen() {
    const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });

    const onGoogleSignIn = async () => {
        try {
            const { createdSessionId, setActive } = await startOAuthFlow();
            if (createdSessionId && setActive) {
                await setActive({ session: createdSessionId });
            }
        } catch (err) {
            console.error("OAuth error", err);
        }
    };
    return (
        <View style={styles.container}>
            <Text style={styles.title}>See what's happening in the world right now.</Text>
            <TouchableOpacity style={styles.button} onPress={onGoogleSignIn}>
                <Text style={styles.buttonText}>Continue with Google</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', padding: 20 },
    title: { color: COLORS.white, fontSize: 28, fontWeight: 'bold', marginBottom: 40 },
    button: { backgroundColor: COLORS.white, padding: 15, borderRadius: 30, alignItems: 'center' },
    buttonText: { color: COLORS.background, fontWeight: 'bold', fontSize: 16 }
});