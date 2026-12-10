import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { SERIF_FONT } from "@/lib/fonts";

interface LandingHeroProps {
  errorMessage: string | null;
}

const PREVIEW_ENTRIES = [
  { initial: "G", domain: "github.com", username: "jane@passsy.app" },
  { initial: "A", domain: "accounts.google.com", username: "john@passsy.app" },
  { initial: "I", domain: "instagram.com", username: "design@passsy.app" },
] as const;

export function LandingHero({ errorMessage }: LandingHeroProps) {
  const { isDark, colors } = useAppColors();

  const accentColor = isDark ? "#22d3ee" : "#0e7490";
  const hairlineColor = isDark ? "rgba(237, 237, 237, 0.08)" : "rgba(23, 23, 23, 0.08)";

  return (
    <View className="my-auto gap-6">
      <View className="gap-3">
        <Text
          style={{ color: colors.onBackground, fontFamily: SERIF_FONT.semiBold }}
          className="text-[34px] leading-[40px] tracking-[-0.02em]"
        >
          Your passwords, synced everywhere
        </Text>

        <Text
          style={{ color: colors.onSurfaceVariant }}
          className="max-w-[300px] text-[15px] leading-[22px]"
        >
          Access credentials from the web app and browser extension, locked behind biometrics on
          your phone.
        </Text>
      </View>

      <View
        style={{
          backgroundColor: colors.surfaceContainerLow,
          borderColor: hairlineColor,
        }}
        className="gap-1 rounded-2xl border p-2"
      >
        <View className="flex-row items-center justify-between px-2.5 pb-1.5 pt-2">
          <Text
            style={{ color: colors.onSurfaceVariant }}
            className="text-xs font-medium leading-4"
          >
            Vault
          </Text>

          <View className="flex-row items-center gap-1.5">
            <View style={{ backgroundColor: accentColor }} className="h-1.5 w-1.5 rounded-full" />
            <Text
              style={{ color: colors.onSurfaceVariant, fontVariant: ["tabular-nums"] }}
              className="font-mono text-xs leading-4"
            >
              3 synced
            </Text>
          </View>
        </View>

        {PREVIEW_ENTRIES.map((entry) => (
          <View
            key={entry.domain}
            style={{ backgroundColor: colors.surfaceContainerHigh }}
            className="flex-row items-center justify-between gap-3 rounded-lg p-2.5"
          >
            <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
              <View
                style={{
                  backgroundColor: colors.surfaceContainerLow,
                  borderColor: hairlineColor,
                }}
                className="h-7 w-7 items-center justify-center rounded-md border"
              >
                <Text
                  style={{ color: colors.onSurfaceVariant }}
                  className="font-mono text-xs font-medium leading-none"
                >
                  {entry.initial}
                </Text>
              </View>

              <View className="min-w-0 flex-1 gap-0.5">
                <Text
                  numberOfLines={1}
                  style={{ color: colors.onSurface }}
                  className="text-[13px] font-medium leading-4"
                >
                  {entry.domain}
                </Text>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={{ color: colors.onSurfaceVariant }}
                  className="text-xs leading-4"
                >
                  {entry.username}
                </Text>
              </View>
            </View>

            <Text
              style={{ color: colors.onSurfaceVariant }}
              className="font-mono text-xs leading-4 tracking-wider"
            >
              ••••••••••••
            </Text>
          </View>
        ))}
      </View>

      {errorMessage ? (
        <View className="w-full rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3">
          <Text className="text-sm text-destructive">{errorMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}
