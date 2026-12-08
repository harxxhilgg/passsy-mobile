import { Image } from "expo-image";
import { useState } from "react";
import { View } from "react-native";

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
    <View className="flex-row items-center gap-4 px-4 py-4">
      {showAvatarImage ? (
        <Image
          source={{ uri: user?.avatarUrl ?? undefined }}
          style={{ width: 56, height: 56, borderRadius: 28 }}
          contentFit="cover"
          onError={() => setAvatarFailed(true)}
        />
      ) : (
        <View
          style={{ backgroundColor: colors.secondaryContainer }}
          className="h-14 w-14 items-center justify-center rounded-full"
        >
          <Text
            style={{ color: colors.onSecondaryContainer }}
            className="text-lg font-bold"
          >
            {getInitials(user?.name ?? null, user?.email ?? null)}
          </Text>
        </View>
      )}

      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-center gap-2">
          <Text
            numberOfLines={1}
            style={{ color: colors.onSurface }}
            className="shrink text-lg font-semibold"
          >
            {displayName}
          </Text>
          <View
            style={{ backgroundColor: colors.secondaryContainer }}
            className="rounded-full px-2.5 py-0.5"
          >
            <Text
              style={{ color: colors.onSecondaryContainer }}
              className="text-[11px] font-medium"
            >
              Google
            </Text>
          </View>
        </View>

        <Text
          numberOfLines={1}
          style={{ color: colors.onSurfaceVariant }}
          className="text-sm"
        >
          {displayEmail}
        </Text>
      </View>
    </View>
  );
}
