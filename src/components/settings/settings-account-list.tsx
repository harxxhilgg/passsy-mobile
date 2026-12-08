import { ListItem, RNHostView, Text as ComposeText } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { Info, ShieldCheck } from "lucide-react-native";
import { View } from "react-native";

import { SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";

interface SettingsAccountListProps {
  email: string | null;
  appVersion: string;
}

export function SettingsAccountList({ email, appVersion }: SettingsAccountListProps) {
  const { colors } = useAppColors();

  return (
    <View className="gap-6 pt-2">
      <SettingsSection title="Account">
        <ListItem
          colors={{ containerColor: colors.surfaceContainer }}
          modifiers={[fillMaxWidth()]}
        >
          <ListItem.LeadingContent>
            <RNHostView matchContents>
              <ShieldCheck size={20} color={colors.onSurfaceVariant} />
            </RNHostView>
          </ListItem.LeadingContent>

          <ListItem.HeadlineContent>
            <ComposeText>Signed-in account</ComposeText>
          </ListItem.HeadlineContent>

          <ListItem.SupportingContent>
            <ComposeText>{email ?? "Signed in with Google"}</ComposeText>
          </ListItem.SupportingContent>
        </ListItem>
      </SettingsSection>

      <SettingsSection title="App Info">
        <ListItem
          colors={{ containerColor: colors.surfaceContainer }}
          modifiers={[fillMaxWidth()]}
        >
          <ListItem.LeadingContent>
            <RNHostView matchContents>
              <Info size={20} color={colors.onSurfaceVariant} />
            </RNHostView>
          </ListItem.LeadingContent>

          <ListItem.HeadlineContent>
            <ComposeText>App version</ComposeText>
          </ListItem.HeadlineContent>

          <ListItem.TrailingContent>
            <ComposeText color={colors.onSurfaceVariant}>v{appVersion}</ComposeText>
          </ListItem.TrailingContent>
        </ListItem>
      </SettingsSection>
    </View>
  );
}
