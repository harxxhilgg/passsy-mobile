import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { SERIF_FONT } from "@/lib/fonts";

export default function SecurityScreen() {
  const { colors } = useAppColors();

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.background }}
      className="pt-3"
    >
      <View className="gap-1 px-4">
        <Text
          style={{ color: colors.onBackground, fontFamily: SERIF_FONT.semiBold }}
          className="text-3xl"
        >
          Security
        </Text>

        <Text style={{ color: colors.onSurfaceVariant }} className="text-sm">
          Review weak or reused passwords.
        </Text>
      </View>
    </SafeAreaView>
  );
}
