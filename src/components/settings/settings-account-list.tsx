import { Text as ComposeText, ListItem, RNHostView } from "@expo/ui/jetpack-compose";
import { clip, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { Info, User } from "lucide-react-native";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { getGroupedItemShape, SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";

interface SettingsAccountListProps {
  name: string | null;
  email: string | null;
  appVersion: string;
}

export function SettingsAccountList({ name, email, appVersion }: SettingsAccountListProps) {
  const { colors } = useAppColors();

  return (
    <View className="gap-6 pt-2">
      <SettingsSection title="Account">
        <ListItem
          colors={{ containerColor: colors.surfaceContainer }}
          modifiers={[fillMaxWidth(), clip(getGroupedItemShape(0, 2))]}
        >
          <ListItem.LeadingContent>
            <RNHostView matchContents>
              <User size={20} color={colors.onSurfaceVariant} />
            </RNHostView>
          </ListItem.LeadingContent>

          <ListItem.HeadlineContent>
            <ComposeText>{name ?? "Passsy User"}</ComposeText>
          </ListItem.HeadlineContent>

          <ListItem.SupportingContent>
            <ComposeText>{email ?? "Not set"}</ComposeText>
          </ListItem.SupportingContent>
        </ListItem>

        <ListItem
          colors={{ containerColor: colors.surfaceContainer }}
          modifiers={[fillMaxWidth(), clip(getGroupedItemShape(1, 2))]}
        >
          <ListItem.LeadingContent>
            <RNHostView matchContents>
              <Svg width={20} height={20} viewBox="0 0 24 24">
                <Path
                  fill={colors.onSurfaceVariant}
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                />
              </Svg>
            </RNHostView>
          </ListItem.LeadingContent>

          <ListItem.HeadlineContent>
            <ComposeText>Signed in with Google</ComposeText>
          </ListItem.HeadlineContent>
        </ListItem>
      </SettingsSection>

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
    </View>
  );
}
