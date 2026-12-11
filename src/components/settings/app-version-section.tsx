import { Text as ComposeText, ListItem, RNHostView } from "@expo/ui/jetpack-compose";
import { clip, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { Info } from "lucide-react-native";

import { getGroupedItemShape, SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";

interface AppVersionSectionProps {
  appVersion: string;
}

export function AppVersionSection({ appVersion }: AppVersionSectionProps) {
  const { colors } = useAppColors();

  return (
    <SettingsSection title="App Info">
      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[fillMaxWidth(), clip(getGroupedItemShape(0, 1))]}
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
  );
}
