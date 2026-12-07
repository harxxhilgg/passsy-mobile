import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Text } from "@/components/ui/text";

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background px-5 pt-7">
      <View className="pb-4">
        <Text className="text-[28px] font-bold leading-[34px] tracking-tight text-foreground">
          Home
        </Text>
      </View>
      <View className="flex-1 items-center justify-center" />
    </SafeAreaView>
  );
}
