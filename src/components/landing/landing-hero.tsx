import { KeyRound } from "lucide-react-native";
import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";

interface LandingHeroProps {
  errorMessage: string | null;
}

export function LandingHero({ errorMessage }: LandingHeroProps) {
  const { colors } = useAppColors();

  return (
    <View className="my-auto items-start gap-4 py-8">
      <View
        style={{
          backgroundColor: colors.surfaceContainer,
          borderColor: colors.outlineVariant,
        }}
        className="h-16 w-16 items-center justify-center rounded-3xl border shadow-sm"
      >
        <KeyRound size={30} color={colors.primary} strokeWidth={2} />
      </View>

      <View className="gap-2">
        <Text
          style={{ color: colors.onBackground }}
          className="text-[32px] font-bold leading-[38px] tracking-tight"
        >
          Your vault, in your pocket.
        </Text>

        <Text style={{ color: colors.onSurfaceVariant }} className="text-base leading-6">
          Sign in to sync your Passsy credentials from the web app and browser extension.
        </Text>
      </View>

      {errorMessage ? (
        <View className="w-full rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3">
          <Text className="text-sm text-destructive">{errorMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}
