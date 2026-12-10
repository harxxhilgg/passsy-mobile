import { View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";

export function LandingHeader() {
  const { isDark, colors } = useAppColors();
  const accentColor = isDark ? "#22d3ee" : "#0e7490";

  return (
    <View className="h-8 flex-row items-center justify-between">
      <View className="flex-row items-center gap-2.5">
        <View
          style={{ backgroundColor: "#5a7684" }}
          className="h-7 w-7 items-center justify-center rounded-lg"
        >
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            <Path
              d="M8 10V7.5a4 4 0 0 1 8 0V10"
              stroke="#e2e8f0"
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Rect x={5} y={10} width={14} height={10} rx={2.5} fill="#facc15" />
            <Rect x={3} y={13} width={18} height={5} rx={1.5} fill="#06b6d4" />
            <Path
              d="M6.5 15.5h5M14.5 15.5h3"
              stroke="#0f172a"
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          </Svg>
        </View>

        <Text style={{ color: colors.onBackground }} className="text-base font-medium leading-none">
          Passsy
        </Text>
      </View>

      <Text
        style={{ color: colors.onSurfaceVariant }}
        className="font-mono text-xs font-medium tracking-wide"
      >
        ****
        <Text style={{ color: accentColor }} className="font-mono text-xs font-medium">
          _
        </Text>
      </Text>
    </View>
  );
}
