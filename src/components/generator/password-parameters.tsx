import { Host, Slider } from "@expo/ui/jetpack-compose";
import { fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { SatinSwitch } from "@/components/ui/satin-switch";
import { useAppColors } from "@/hooks/use-app-colors";
import { MONO_FONT, SANS_FONT } from "@/lib/fonts";
import { MAX_LENGTH, MIN_LENGTH } from "@/lib/password";

interface PasswordParametersProps {
  length: number;
  withNumbers: boolean;
  withSymbols: boolean;
  onChangeLength: (nextLength: number) => void;
  onToggleNumbers: (enabled: boolean) => void;
  onToggleSymbols: (enabled: boolean) => void;
}

export function PasswordParameters({
  length,
  withNumbers,
  withSymbols,
  onChangeLength,
  onToggleNumbers,
  onToggleSymbols,
}: PasswordParametersProps) {
  const { isDark, seedColor, colors, satin } = useAppColors();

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
        Parameters
      </Text>

      <View style={styles.group}>
        {/* Row 1: Length Slider (native M3 vertical-bar thumb) */}
        <View
          style={[
            styles.card,
            styles.topCard,
            {
              backgroundColor: colors.surfaceContainer,
              borderColor: satin.hairline,
            },
          ]}
        >
          <View style={styles.lengthHeader}>
            <Text
              style={{
                color: colors.onSurface,
                fontFamily: SANS_FONT.semiBold,
                fontSize: 15,
              }}
            >
              Length
            </Text>

            <View
              style={[
                styles.lengthBadge,
                {
                  backgroundColor: colors.surfaceContainerHigh,
                  borderColor: satin.hairline,
                },
              ]}
            >
              <Text
                style={{
                  color: colors.onSurface,
                  fontFamily: MONO_FONT.semiBold,
                  fontSize: 12,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {length}
              </Text>
            </View>
          </View>

          <Host
            matchContents={{ vertical: true }}
            style={{ width: "100%" }}
            colorScheme={isDark ? "dark" : "light"}
            seedColor={seedColor}
          >
            <Slider
              value={length}
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              modifiers={[fillMaxWidth()]}
              colors={{
                thumbColor: colors.primary,
                activeTrackColor: colors.primary,
                inactiveTrackColor: isDark ? "#0B0B0E" : "#DFDFE6",
              }}
              onValueChange={(value) => {
                const rounded = Math.round(value);
                if (rounded !== length) {
                  onChangeLength(rounded);
                }
              }}
            />
          </Host>
        </View>

        {/* Row 2: Numbers */}
        <Pressable
          onPress={() => onToggleNumbers(!withNumbers)}
          style={[
            styles.card,
            styles.middleCard,
            {
              backgroundColor: colors.surfaceContainer,
              borderColor: satin.hairline,
            },
          ]}
        >
          <View style={styles.labelGroup}>
            <Text
              style={{
                color: colors.onSurface,
                fontFamily: SANS_FONT.semiBold,
                fontSize: 15,
              }}
            >
              Numbers
            </Text>
            <Text
              style={{
                color: colors.onSurfaceVariant,
                fontFamily: MONO_FONT.regular,
                fontSize: 12,
                letterSpacing: 1.5,
              }}
            >
              0-9
            </Text>
          </View>

          <SatinSwitch
            value={withNumbers}
            onValueChange={onToggleNumbers}
            accessibilityLabel="Include numbers"
          />
        </Pressable>

        {/* Row 3: Symbols */}
        <Pressable
          onPress={() => onToggleSymbols(!withSymbols)}
          style={[
            styles.card,
            styles.bottomCard,
            {
              backgroundColor: colors.surfaceContainer,
              borderColor: satin.hairline,
            },
          ]}
        >
          <View style={styles.labelGroup}>
            <Text
              style={{
                color: colors.onSurface,
                fontFamily: SANS_FONT.semiBold,
                fontSize: 15,
              }}
            >
              Symbols
            </Text>
            <Text
              style={{
                color: colors.onSurfaceVariant,
                fontFamily: MONO_FONT.regular,
                fontSize: 12,
                letterSpacing: 1.5,
              }}
            >
              !@#$%^&amp;*
            </Text>
          </View>

          <SatinSwitch
            value={withSymbols}
            onValueChange={onToggleSymbols}
            accessibilityLabel="Include symbols"
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    gap: 10,
  },
  group: {
    gap: 3,
  },
  card: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  topCard: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    gap: 8,
  },
  middleCard: {
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bottomCard: {
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lengthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lengthBadge: {
    minWidth: 38,
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  labelGroup: {
    gap: 5,
  },
});
