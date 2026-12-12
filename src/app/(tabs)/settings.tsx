import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileMenu } from "@/components/profile/profile-menu";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAuthStore } from "@/stores/auth-store";

export default function SettingsScreen() {
  const { colors } = useAppColors();
  const user = useAuthStore((state) => state.user);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} className="pt-2">
      <TabTransitionView>
        <View className="flex-1 gap-3">
          <ProfileHeader user={user} />

          <ProfileMenu />
        </View>
      </TabTransitionView>
    </SafeAreaView>
  );
}
