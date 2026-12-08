import {
  HorizontalDivider,
  ListItem,
  RNHostView,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import { clickable, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import { ChevronRight, Palette, Settings } from "lucide-react-native";

import { SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";

export function ProfileMenu() {
  const { colors } = useAppColors();

  return (
    <SettingsSection title="Preferences">
      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[fillMaxWidth(), clickable(() => router.push("/appearance"))]}
      >
        <ListItem.LeadingContent>
          <RNHostView matchContents>
            <Palette size={20} color={colors.onSurfaceVariant} />
          </RNHostView>
        </ListItem.LeadingContent>

        <ListItem.HeadlineContent>
          <ComposeText>Appearance</ComposeText>
        </ListItem.HeadlineContent>

        <ListItem.SupportingContent>
          <ComposeText>Theme &amp; dynamic colors</ComposeText>
        </ListItem.SupportingContent>

        <ListItem.TrailingContent>
          <RNHostView matchContents>
            <ChevronRight size={20} color={colors.onSurfaceVariant} />
          </RNHostView>
        </ListItem.TrailingContent>
      </ListItem>

      <HorizontalDivider color={colors.outlineVariant} />

      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[fillMaxWidth(), clickable(() => router.push("/settings"))]}
      >
        <ListItem.LeadingContent>
          <RNHostView matchContents>
            <Settings size={20} color={colors.onSurfaceVariant} />
          </RNHostView>
        </ListItem.LeadingContent>

        <ListItem.HeadlineContent>
          <ComposeText>Settings</ComposeText>
        </ListItem.HeadlineContent>

        <ListItem.SupportingContent>
          <ComposeText>Account &amp; sign out</ComposeText>
        </ListItem.SupportingContent>

        <ListItem.TrailingContent>
          <RNHostView matchContents>
            <ChevronRight size={20} color={colors.onSurfaceVariant} />
          </RNHostView>
        </ListItem.TrailingContent>
      </ListItem>
    </SettingsSection>
  );
}
