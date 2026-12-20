import { Text as ComposeText, ListItem, RNHostView } from "@expo/ui/jetpack-compose";
import { clickable, clip, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { BadgeExclamationPoint } from "lucide-react-native";
import { Platform, ToastAndroid } from "react-native";

import { getGroupedItemShape, SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";
import { type AppBuildInfo, formatAppBuildLabel } from "@/lib/build-info";
import { copyToClipboard } from "@/lib/clipboard";

interface AppVersionSectionProps {
  buildInfo: AppBuildInfo;
}

export function AppVersionSection({ buildInfo }: AppVersionSectionProps) {
  const { colors } = useAppColors();
  const versionLabel = formatAppBuildLabel(buildInfo);

  const handleCopyVersion = async () => {
    await copyToClipboard(versionLabel, { autoClearMs: 300000 });

    if (Platform.OS === "android") {
      ToastAndroid.show("Version copied to clipboard", ToastAndroid.SHORT);
    }
  };

  return (
    <SettingsSection title="App Info">
      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[
          fillMaxWidth(),
          clip(getGroupedItemShape(0, 1)),
          clickable(() => void handleCopyVersion()),
        ]}
      >
        <ListItem.LeadingContent>
          <RNHostView matchContents>
            <BadgeExclamationPoint size={20} color={colors.onSurfaceVariant} />
          </RNHostView>
        </ListItem.LeadingContent>

        <ListItem.HeadlineContent>
          <ComposeText>Version</ComposeText>
        </ListItem.HeadlineContent>

        <ListItem.TrailingContent>
          <ComposeText color={colors.onSurfaceVariant} style={{ letterSpacing: 0.5 }}>
            {versionLabel}
          </ComposeText>
        </ListItem.TrailingContent>
      </ListItem>
    </SettingsSection>
  );
}
