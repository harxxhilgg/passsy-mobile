import { NativeTabs } from "expo-router/native-tabs";

import { useAppColors } from "@/hooks/use-app-colors";

export default function TabsLayout() {
  const { isDark, colors, monetActive } = useAppColors();
  const selectedTabColor = monetActive ? colors.primary : colors.onSurface;
  const indicatorColor = monetActive ? colors.secondaryContainer : isDark ? "#232833" : "#E4E7E6";
  const rippleColor = monetActive ? colors.primaryContainer : colors.surfaceContainerHigh;

  return (
    <NativeTabs
      backgroundColor={colors.surfaceContainer}
      indicatorColor={indicatorColor}
      rippleColor={rippleColor}
      labelVisibilityMode="labeled"
      iconColor={{ default: colors.onSurfaceVariant, selected: selectedTabColor }}
      labelStyle={{
        default: { color: colors.onSurfaceVariant, fontWeight: "500" },
        selected: { color: selectedTabColor, fontWeight: "700" },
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
