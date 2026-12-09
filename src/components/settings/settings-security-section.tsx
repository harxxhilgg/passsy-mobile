import { ListItem, RNHostView, Switch, Text as ComposeText } from "@expo/ui/jetpack-compose";
import { clickable, clip, fillMaxWidth, padding } from "@expo/ui/jetpack-compose/modifiers";
import { Lock } from "lucide-react-native";
import { Platform } from "react-native";

import { getGroupedItemShape, SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";

interface SettingsSecuritySectionProps {
  appLockEnabled: boolean;
  isAuthenticating: boolean;
  onToggleAppLock: (enabled: boolean) => void;
}

export function SettingsSecuritySection({
  appLockEnabled,
  isAuthenticating,
  onToggleAppLock,
}: SettingsSecuritySectionProps) {
  const { colors } = useAppColors();
  const isSupported = Platform.OS !== "web";
  const isEnabled = isSupported && !isAuthenticating;

  return (
    <SettingsSection title="Security">
      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[
          fillMaxWidth(),
          clip(getGroupedItemShape(0, 1)),
          padding(0, 4, 0, 4),
          clickable(() => {
            if (isEnabled) {
              onToggleAppLock(!appLockEnabled);
            }
          }),
        ]}
      >
        <ListItem.LeadingContent>
          <RNHostView matchContents>
            <Lock size={20} color={colors.onSurfaceVariant} />
          </RNHostView>
        </ListItem.LeadingContent>

        <ListItem.HeadlineContent>
          <ComposeText>App lock</ComposeText>
        </ListItem.HeadlineContent>

        <ListItem.SupportingContent>
          <ComposeText>
            {isSupported ? "Use phone screen lock" : "Not supported on web"}
          </ComposeText>
        </ListItem.SupportingContent>

        <ListItem.TrailingContent>
          <Switch
            value={appLockEnabled && isSupported}
            enabled={isEnabled}
            onCheckedChange={(checked) => {
              if (isEnabled) {
                onToggleAppLock(checked);
              }
            }}
          />
        </ListItem.TrailingContent>
      </ListItem>
    </SettingsSection>
  );
}
