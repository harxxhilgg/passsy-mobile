import { NativeTabs } from "expo-router/native-tabs";
import { useColorScheme } from "nativewind";

export default function TabsLayout() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const backgroundColor = isDark ? "#1A1C1C" : "#F4F3F3";
  const indicatorColor = isDark ? "#59413E" : "#FEDAD6";
  const rippleColor = isDark ? "#78342E" : "#FEA096";
  const defaultColor = isDark ? "#E1BFBB" : "#59413E";
  const selectedColor = isDark ? "#FFB4AC" : "#760009";

  return (
    <NativeTabs
      backgroundColor={backgroundColor}
      indicatorColor={indicatorColor}
      rippleColor={rippleColor}
      iconColor={{ default: defaultColor, selected: selectedColor }}
      labelStyle={{
        default: { color: defaultColor },
        selected: { color: selectedColor },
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
            default: require("@/assets/images/tabIcons/user.png"),
            selected: require("@/assets/images/tabIcons/user-filled.png"),
          }}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
