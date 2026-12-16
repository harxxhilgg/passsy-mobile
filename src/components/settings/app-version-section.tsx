import { Text as ComposeText, ListItem, RNHostView } from "@expo/ui/jetpack-compose";
import { clip, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { BadgeExclamationPoint } from "lucide-react-native";

import { getGroupedItemShape, SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";
import { type AppBuildInfo, formatAppBuildLabel } from "@/lib/build-info";

interface AppVersionSectionProps {
  buildInfo: AppBuildInfo;
}

export function AppVersionSection({ buildInfo }: AppVersionSectionProps) {
  const { colors } = useAppColors();

  return (
    <SettingsSection title="App Info">
      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[fillMaxWidth(), clip(getGroupedItemShape(0, 1))]}
      >
        <ListItem.LeadingContent>
          <RNHostView matchContents>
            <BadgeExclamationPoint size={20} color={colors.onSurfaceVariant} />
          </RNHostView>
        </ListItem.LeadingContent>

        <ListItem.HeadlineContent>
          <ComposeText>Passsy version</ComposeText>
        </ListItem.HeadlineContent>

        <ListItem.SupportingContent>
          <ComposeText color={colors.onSurfaceVariant} style={{ letterSpacing: 0.5 }}>
            {formatAppBuildLabel(buildInfo)}
          </ComposeText>
        </ListItem.SupportingContent>
      </ListItem>
    </SettingsSection>
  );
}
