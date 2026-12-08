import {
  Host,
  OutlinedButton,
  RNHostView,
  Row,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { LogOut } from "lucide-react-native";
import { View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";

interface LogoutButtonProps {
  isLoggingOut: boolean;
  onPress: () => void;
}

export function LogoutButton({ isLoggingOut, onPress }: LogoutButtonProps) {
  const { isDark, seedColor, colors } = useAppColors();

  return (
    <View className="px-4 pb-2">
      <Host
        matchContents={{ vertical: true }}
        style={{ width: "100%" }}
        colorScheme={isDark ? "dark" : "light"}
        seedColor={seedColor}
      >
        <OutlinedButton
          modifiers={[fillMaxWidth()]}
          enabled={!isLoggingOut}
          contentPadding={{ top: 14, bottom: 14, start: 20, end: 20 }}
          colors={{ contentColor: colors.error }}
          onClick={onPress}
        >
          <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
            <RNHostView matchContents>
              <LogOut size={18} color={colors.error} />
            </RNHostView>

            <ComposeText style={{ typography: "labelLarge" }}>
              {isLoggingOut ? "Logging out..." : "Log out"}
            </ComposeText>
          </Row>
        </OutlinedButton>
      </Host>
    </View>
  );
}
