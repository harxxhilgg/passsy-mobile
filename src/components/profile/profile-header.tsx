import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { GradientText } from "@/components/ui/gradient-text";
import { useAppColors } from "@/hooks/use-app-colors";
import { DISPLAY_FONT, SANS_FONT } from "@/lib/fonts";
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
  const { colors, satin } = useAppColors();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const showAvatarImage = Boolean(user?.avatarUrl) && !avatarFailed;
  const displayName = user?.name ?? "Passsy User";
  const displayEmail = user?.email ?? "Signed in with Google";

  return (
    <View style={styles.container}>
      <View style={styles.textCol}>
        <GradientText
          colors={satin.titleGradient}
          numberOfLines={1}
          style={{
            fontFamily: DISPLAY_FONT.semiBold,
            fontSize: 32,
            lineHeight: 36,
            letterSpacing: -0.7,
          }}
        >
          {displayName}
        </GradientText>

        <Text
          numberOfLines={1}
          style={{
            color: colors.onSurfaceVariant,
            fontFamily: SANS_FONT.regular,
            fontSize: 13.5,
          }}
        >
          {displayEmail}
        </Text>
      </View>

      {showAvatarImage ? (
        <View style={styles.avatarWrap}>
          <Image
            source={{ uri: user?.avatarUrl ?? undefined }}
            style={styles.avatarImage}
            contentFit="cover"
            onError={() => setAvatarFailed(true)}
          />
        </View>
      ) : (
        <LinearGradient
          colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.medallion}
        >
          <Text
            style={{
              color: satin.buttonText,
              fontFamily: SANS_FONT.semiBold,
              fontSize: 20,
              letterSpacing: -0.3,
            }}
          >
            {getInitials(user?.name ?? null, user?.email ?? null)}
          </Text>
        </LinearGradient>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 4,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  avatarWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    overflow: "hidden",
    flexShrink: 0,
  },
  avatarImage: {
    width: 58,
    height: 58,
  },
  medallion: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
