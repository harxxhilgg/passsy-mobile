import { Image } from "expo-image";
import { User } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { SatinListRow, SatinListSection } from "@/components/ui/satin-list-row";
import { useAppColors } from "@/hooks/use-app-colors";

interface SettingsAccountListProps {
  name: string | null;
  email: string | null;
  avatarUrl?: string | null;
}

export function SettingsAccountList({ name, email, avatarUrl }: SettingsAccountListProps) {
  const { colors } = useAppColors();
  const [avatarFailed, setAvatarFailed] = useState(false);

  const showAvatar = Boolean(avatarUrl) && !avatarFailed;

  return (
    <View style={{ paddingTop: 10 }}>
      <SatinListSection title="Account">
        <SatinListRow
          title={name ?? "Passsy User"}
          subtitle={email ?? "Not set"}
          index={0}
          count={2}
          icon={
            showAvatar ? (
              <Image
                source={{ uri: avatarUrl ?? undefined }}
                style={{ width: 42, height: 42, borderRadius: 21 }}
                contentFit="cover"
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <User size={20} color={colors.onSurfaceVariant} strokeWidth={2} />
            )
          }
        />

        <SatinListRow
          title="Signed in with Google"
          index={1}
          count={2}
          icon={
            <Svg width={20} height={20} viewBox="0 0 24 24">
              <Path
                fill={colors.onSurfaceVariant}
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
              />
            </Svg>
          }
        />
      </SatinListSection>
    </View>
  );
}
