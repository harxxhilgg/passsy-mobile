import { Lock } from "lucide-react-native";
import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";

export function LandingHeader() {
  const { colors } = useAppColors();

  return (
    <View className="flex-row items-center justify-between pt-2">
      <View className="flex-row items-center gap-2">
        <View
          style={{ backgroundColor: colors.primary }}
          className="h-9 w-9 items-center justify-center rounded-xl shadow-sm"
        >
          <Lock size={18} color={colors.onPrimary} strokeWidth={2.2} />
        </View>

        <Text style={{ color: colors.onBackground }} className="text-lg font-semibold">
          Passsy
        </Text>
      </View>

      <Text
        style={{ color: colors.onSurfaceVariant }}
        className="font-mono text-xs font-medium"
      >
        mobile
      </Text>
    </View>
  );
}
