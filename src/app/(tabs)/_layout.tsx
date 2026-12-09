import { NativeTabs } from "expo-router/native-tabs";

import { useAppColors } from "@/hooks/use-app-colors";

export default function TabsLayout() {
  const { colors } = useAppColors();

  return (
    <NativeTabs
      backgroundColor={colors.surfaceContainer}
      indicatorColor={colors.secondaryContainer}
      rippleColor={colors.primaryContainer}
      iconColor={{ default: colors.onSurfaceVariant, selected: colors.primary }}
      labelStyle={{
        default: { color: colors.onSurfaceVariant },
        selected: { color: colors.primary },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={{
            default: require("@/assets/images/tabIcons/home.png"),
            selected: require("@/assets/images/tabIcons/home-filled.png"),
          }}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>

        <NativeTabs.Trigger.Icon
          src={{
            default: require("@/assets/images/tabIcons/person.png"),
            selected: require("@/assets/images/tabIcons/person-filled.png"),
          }}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
