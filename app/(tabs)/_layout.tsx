import React from "react";
import { Text } from "react-native";
import { Tabs } from "expo-router";
import { COLORS } from "../../constants/theme";

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: { backgroundColor: COLORS.background },
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.grey,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Home",
                    tabBarIcon: ({ color }) => <Text style={{ color }}>🏠</Text>, // Replace with proper icon
                }}
            />
            <Tabs.Screen
                name="create"
                options={{
                    title: "Create",
                    tabBarIcon: ({ color }) => <Text style={{ color }}>➕</Text>,
                }}
            />
            <Tabs.Screen
                name="bookmarks"
                options={{
                    title: "Bookmarks",
                    tabBarIcon: ({ color }) => <Text style={{ color }}>🔖</Text>,
                }}
            />
            <Tabs.Screen
                name="notifications"
                options={{
                    title: "Notifications",
                    tabBarIcon: ({ color }) => <Text style={{ color }}>🔔</Text>,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: ({ color }) => <Text style={{ color }}>👤</Text>,
                }}
            />
        </Tabs>
    );
}
