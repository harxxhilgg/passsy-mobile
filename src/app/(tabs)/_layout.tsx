import { NativeTabs } from "expo-router/native-tabs";

import { useAppColors } from "@/hooks/use-app-colors";

export default function TabsLayout() {
  const { colors } = useAppColors();

  return (
    <NativeTabs
      backgroundColor={colors.surfaceContainer}
      indicatorColor={colors.secondaryContainer}
      rippleColor={colors.primaryContainer}
      labelVisibilityMode="labeled"
      iconColor={{ default: colors.onSurfaceVariant, selected: colors.primary }}
      labelStyle={{
        default: { color: colors.onSurfaceVariant, fontWeight: "500" },
        selected: { color: colors.primary, fontWeight: "700" },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Generate</NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={{
            default: require("@/assets/images/tabIcons/generate.png"),
            selected: require("@/assets/images/tabIcons/generate-filled.png"),
          }}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="vault">
        <NativeTabs.Trigger.Label>Vault</NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={{
            default: require("@/assets/images/tabIcons/folder.png"),
            selected: require("@/assets/images/tabIcons/folder-filled.png"),
          }}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="security">
        <NativeTabs.Trigger.Label>Security</NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={{
            default: require("@/assets/images/tabIcons/shield.png"),
            selected: require("@/assets/images/tabIcons/shield-filled.png"),
          }}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={{
            default: require("@/assets/images/tabIcons/settings.png"),
            selected: require("@/assets/images/tabIcons/settings-filled.png"),
          }}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
