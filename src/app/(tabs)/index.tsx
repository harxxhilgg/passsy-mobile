import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppColors } from "@/hooks/use-app-colors";

export default function HomeScreen() {
  const { colors } = useAppColors();

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      className="px-5 pt-2"
    >
      <View className="flex-1 items-center justify-center" />
    </SafeAreaView>
  );
}
