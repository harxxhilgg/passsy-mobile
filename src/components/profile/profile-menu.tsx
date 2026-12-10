import { Text as ComposeText, ListItem, RNHostView } from "@expo/ui/jetpack-compose";
import { clickable, clip, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import { ChevronRight, Palette, ShieldCheck } from "lucide-react-native";

import { getGroupedItemShape, SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";

export function ProfileMenu() {
  const { colors } = useAppColors();

  return (
    <SettingsSection title="Preferences">
      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[
          fillMaxWidth(),
          clip(getGroupedItemShape(0, 2)),
          clickable(() => router.push("/appearance")),
        ]}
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

      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[
          fillMaxWidth(),
          clip(getGroupedItemShape(1, 2)),
          clickable(() => router.push("/account")),
        ]}
      >
        <ListItem.LeadingContent>
          <RNHostView matchContents>
            <ShieldCheck size={20} color={colors.onSurfaceVariant} />
          </RNHostView>
        </ListItem.LeadingContent>

        <ListItem.HeadlineContent>
          <ComposeText>Security</ComposeText>
        </ListItem.HeadlineContent>

        <ListItem.SupportingContent>
          <ComposeText>Account, app lock &amp; sign out</ComposeText>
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
