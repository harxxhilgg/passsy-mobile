import { SafeAreaView } from "react-native-safe-area-context";

import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileMenu } from "@/components/profile/profile-menu";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAuthStore } from "@/stores/auth-store";

export default function ProfileScreen() {
  const { colors } = useAppColors();
  const user = useAuthStore((state) => state.user);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      className="pt-2"
    >
      <ProfileHeader user={user} />

      <ProfileMenu />
    </SafeAreaView>
  );
}
