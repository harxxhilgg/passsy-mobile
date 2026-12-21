import { LogOut } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { SatinButton } from "@/components/ui/satin-button";

interface LogoutButtonProps {
  isLoggingOut: boolean;
  onPress: () => void;
}

export function LogoutButton({ isLoggingOut, onPress }: LogoutButtonProps) {
  return (
    <View style={styles.wrap}>
      <SatinButton
        variant="destructive"
        label={isLoggingOut ? "Logging out..." : "Log out"}
        isLoading={isLoggingOut}
        onPress={onPress}
        leading={<LogOut size={18} color="#FFFFFF" strokeWidth={2} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
});
