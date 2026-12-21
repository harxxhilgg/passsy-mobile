import { Lock } from "lucide-react-native";

import { SatinListRow, SatinListSection } from "@/components/ui/satin-list-row";
import { SatinSwitch } from "@/components/ui/satin-switch";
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
  const isEnabled = !isAuthenticating;

  return (
    <SatinListSection title="Security">
      <SatinListRow
        title="App lock"
        subtitle="Use phone screen lock"
        index={0}
        count={1}
        disabled={!isEnabled}
        onPress={() => {
          if (isEnabled) {
            onToggleAppLock(!appLockEnabled);
          }
        }}
        icon={<Lock size={20} color={colors.onSurfaceVariant} strokeWidth={2} />}
        trailing={
          <SatinSwitch
            value={appLockEnabled}
            disabled={!isEnabled}
            onValueChange={(checked) => {
              if (isEnabled) {
                onToggleAppLock(checked);
              }
            }}
            accessibilityLabel="Enable app lock"
          />
        }
      />
    </SatinListSection>
  );
}
