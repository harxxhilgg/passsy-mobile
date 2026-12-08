import {
  HorizontalDivider,
  ListItem,
  RadioButton,
  RNHostView,
  Switch,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import { clickable, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { Contrast, Moon, Palette, Sun } from "lucide-react-native";
import { Fragment } from "react";
import { View } from "react-native";

import { SettingsSection } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";
import type { ThemeMode } from "@/stores/appearance-store";

interface AppearanceListProps {
  themeMode: ThemeMode;
  onSelectTheme: (mode: ThemeMode) => void;
  onToggleDynamicColors: (checked: boolean) => void;
}

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  Icon: typeof Contrast;
}[] = [
  { value: "system", label: "Automatic", Icon: Contrast },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

export function AppearanceList({
  themeMode,
  onSelectTheme,
  onToggleDynamicColors,
}: AppearanceListProps) {
  const { useDynamicColors, isDynamicColorAvailable, colors } = useAppColors();

  return (
    <View className="gap-6 pt-2">
      <SettingsSection title="Theme">
        {THEME_OPTIONS.map(({ value, label, Icon }, index) => (
          <Fragment key={value}>
            {index > 0 ? <HorizontalDivider color={colors.outlineVariant} /> : null}
            <ListItem
              colors={{ containerColor: colors.surfaceContainer }}
              modifiers={[fillMaxWidth(), clickable(() => onSelectTheme(value))]}
            >
              <ListItem.LeadingContent>
                <RNHostView matchContents>
                  <Icon size={20} color={colors.onSurfaceVariant} />
                </RNHostView>
              </ListItem.LeadingContent>

              <ListItem.HeadlineContent>
                <ComposeText>{label}</ComposeText>
              </ListItem.HeadlineContent>

              <ListItem.TrailingContent>
                <RadioButton
                  selected={themeMode === value}
                  onClick={() => onSelectTheme(value)}
                />
              </ListItem.TrailingContent>
            </ListItem>
          </Fragment>
        ))}
      </SettingsSection>

      <SettingsSection title="Colors">
        <ListItem
          colors={{ containerColor: colors.surfaceContainer }}
          modifiers={[
            fillMaxWidth(),
            clickable(() => onToggleDynamicColors(!useDynamicColors)),
          ]}
        >
          <ListItem.LeadingContent>
            <RNHostView matchContents>
              <Palette size={20} color={colors.onSurfaceVariant} />
            </RNHostView>
          </ListItem.LeadingContent>

          <ListItem.HeadlineContent>
            <ComposeText>Dynamic colors</ComposeText>
          </ListItem.HeadlineContent>

          <ListItem.SupportingContent>
            <ComposeText>
              {isDynamicColorAvailable
                ? "Material You wallpaper palette"
                : "Requires Android 12 or higher"}
            </ComposeText>
          </ListItem.SupportingContent>

          <ListItem.TrailingContent>
            <Switch
              value={useDynamicColors && isDynamicColorAvailable}
              enabled={isDynamicColorAvailable}
              onCheckedChange={onToggleDynamicColors}
            />
          </ListItem.TrailingContent>
        </ListItem>
      </SettingsSection>
    </View>
  );
}
