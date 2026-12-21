import { router } from "expo-router";
import { ArrowLeftRight, ChevronRight, History, Palette, ShieldCheck } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";

function getGroupedBorderRadii(index: number, count: number) {
  if (count <= 1) {
    return {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    };
  }
  if (index === 0) {
    return {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      borderBottomLeftRadius: 5,
      borderBottomRightRadius: 5,
    };
  }
  if (index === count - 1) {
    return {
      borderTopLeftRadius: 5,
      borderTopRightRadius: 5,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    };
  }
  return {
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  };
}

interface MenuRowProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  index: number;
  count: number;
  onPress: () => void;
}

function MenuRow({ icon, title, subtitle, index, count, onPress }: MenuRowProps) {
  const { isDark, colors } = useAppColors();
  const radii = getGroupedBorderRadii(index, count);

  return (
    <View
      style={[
        styles.rowOuter,
        radii,
        {
          backgroundColor: colors.surfaceContainer,
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        android_ripple={{
          color: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
        }}
        style={styles.rowInner}
      >
        <View
          style={[
            styles.iconWell,
            {
              backgroundColor: colors.background,
            },
          ]}
        >
          {icon}
        </View>

        <View style={styles.textCol}>
          <Text
            numberOfLines={1}
            style={{
              color: colors.onSurface,
              fontFamily: SANS_FONT.medium,
              fontSize: 15,
            }}
          >
            {title}
          </Text>
          <Text
            numberOfLines={1}
            style={{
              color: colors.onSurfaceVariant,
              fontFamily: SANS_FONT.regular,
              fontSize: 12.5,
            }}
          >
            {subtitle}
          </Text>
        </View>

        <ChevronRight size={18} color={colors.onSurfaceVariant} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

interface MenuSectionProps {
  title: string;
  children: ReactNode;
}

function MenuSection({ title, children }: MenuSectionProps) {
  const { colors } = useAppColors();
  return (
    <View style={styles.section}>
      <Text
        style={{
          color: colors.onSurfaceVariant,
          fontFamily: SANS_FONT.semiBold,
          fontSize: 11,
          letterSpacing: 1.4,
          textTransform: "uppercase",
          paddingHorizontal: 4,
        }}
      >
        {title}
      </Text>
      <View style={styles.group}>{children}</View>
    </View>
  );
}

export function ProfileMenu() {
  const { colors } = useAppColors();

  return (
    <View style={styles.container}>
      <MenuSection title="Activity">
        <MenuRow
          icon={<History size={20} color={colors.onSurface} strokeWidth={1.9} />}
          title="History"
          subtitle="Recent vault activity"
          index={0}
          count={1}
          onPress={() => router.push("/history")}
        />
      </MenuSection>

      <MenuSection title="Preferences">
        <MenuRow
          icon={<Palette size={20} color={colors.onSurface} strokeWidth={1.9} />}
          title="Appearance"
          subtitle="Theme & dynamic colors"
          index={0}
          count={1}
          onPress={() => router.push("/appearance")}
        />
      </MenuSection>

      <MenuSection title="Account">
        <MenuRow
          icon={<ArrowLeftRight size={20} color={colors.onSurface} strokeWidth={1.9} />}
          title="Import & Export"
          subtitle="Back up or migrate passwords"
          index={0}
          count={2}
          onPress={() => router.push("/import-export")}
        />

        <MenuRow
          icon={<ShieldCheck size={20} color={colors.onSurface} strokeWidth={1.9} />}
          title="Security"
          subtitle="Account, app lock & sign out"
          index={1}
          count={2}
          onPress={() => router.push("/account")}
        />
      </MenuSection>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  section: {
    paddingHorizontal: 16,
    gap: 8,
  },
  group: {
    gap: 3,
  },
  rowOuter: {
    overflow: "hidden",
  },
  rowInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  iconWell: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
});
