import { Image } from "expo-image";
import { useState } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import type { AuthUser } from "@/stores/auth-store";

interface ProfileHeaderProps {
  user: AuthUser | null;
}

function getInitials(name: string | null, email: string | null): string {
  const source = (name ?? email ?? "P").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  const { colors } = useAppColors();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const showAvatarImage = Boolean(user?.avatarUrl) && !avatarFailed;
  const displayName = user?.name ?? "Passsy User";
  const displayEmail = user?.email ?? "Signed in with Google";

  return (
    <View
      style={{ backgroundColor: colors.surfaceContainer }}
      className="mx-4 my-2 flex-row items-center gap-3.5 rounded-[22px] px-4 py-4"
    >
      {showAvatarImage ? (
        <Image
          source={{ uri: user?.avatarUrl ?? undefined }}
          style={{ width: 56, height: 56, borderRadius: 28 }}
          contentFit="cover"
          onError={() => setAvatarFailed(true)}
        />
      ) : (
        <View
          style={{
            backgroundColor: colors.surfaceContainerHigh,
            borderColor: colors.outlineVariant,
            borderWidth: 1,
          }}
          className="h-14 w-14 items-center justify-center rounded-full"
        >
          <Text style={{ color: colors.onSurface }} className="text-lg font-bold">
            {getInitials(user?.name ?? null, user?.email ?? null)}
          </Text>
        </View>
      )}

      <View className="min-w-0 flex-1 gap-0.5">
        <Text
          numberOfLines={1}
          style={{ color: colors.onSurface }}
          className="text-[16.5px] font-semibold"
        >
          {displayName}
        </Text>

        <Text numberOfLines={1} style={{ color: colors.onSurfaceVariant }} className="text-[13px]">
          {displayEmail}
        </Text>
      </View>

      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path
          fill={colors.onSurfaceVariant}
          d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
        />
      </Svg>
    </View>
  );
}
