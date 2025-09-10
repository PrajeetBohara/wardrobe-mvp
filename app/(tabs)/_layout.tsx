// /app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerTitleAlign: 'center' }}>
      <Tabs.Screen name="wardrobe" options={{ title: 'Wardrobe' }} />
      <Tabs.Screen name="suggest"  options={{ title: 'Suggest'  }} />
      {/* We'll add Suggest & Profile later */}
    </Tabs>
  );
}
