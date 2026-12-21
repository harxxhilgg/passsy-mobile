import {
  Column,
  Text as ComposeText,
  Host,
  ListItem,
  RNHostView,
  Row,
  Slider,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  fillMaxWidth,
  padding,
  Shapes,
} from "@expo/ui/jetpack-compose/modifiers";
import { StyleSheet, Text, View } from "react-native";

import { SatinSwitch } from "@/components/ui/satin-switch";
import { getGroupedItemShape } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";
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
  const { isDark, seedColor, colors } = useAppColors();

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

      <Host
        matchContents={{ vertical: true }}
        style={{ width: "100%" }}
        colorScheme={isDark ? "dark" : "light"}
        seedColor={seedColor}
      >
        <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 3 }}>
          {/* Row 1: Length Slider (native M3 vertical-bar thumb) */}
          <ListItem
            colors={{ containerColor: colors.surfaceContainer }}
            modifiers={[fillMaxWidth(), clip(getGroupedItemShape(0, 3))]}
          >
            <ListItem.HeadlineContent>
              <Row
                modifiers={[fillMaxWidth()]}
                horizontalArrangement="spaceBetween"
                verticalAlignment="center"
              >
                <ComposeText
                  color={colors.onSurface}
                  style={{ typography: "titleMedium", fontWeight: "600" }}
                >
                  Length
                </ComposeText>

                <Row
                  modifiers={[
                    clip(Shapes.Circle),
                    background(colors.surfaceContainerHigh),
                    padding(12, 3, 12, 3),
                  ]}
                  verticalAlignment="center"
                >
                  <ComposeText
                    color={colors.onSurface}
                    style={{
                      typography: "labelMedium",
                      fontFamily: "monospace",
                      fontWeight: "bold",
                    }}
                  >
                    {String(length)}
                  </ComposeText>
                </Row>
              </Row>
            </ListItem.HeadlineContent>

            <ListItem.SupportingContent>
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
            </ListItem.SupportingContent>
          </ListItem>

          {/* Row 2: Numbers (native Compose ListItem + ripple) */}
          <ListItem
            colors={{ containerColor: colors.surfaceContainer }}
            modifiers={[
              fillMaxWidth(),
              clip(getGroupedItemShape(1, 3)),
              clickable(() => onToggleNumbers(!withNumbers)),
            ]}
          >
            <ListItem.HeadlineContent>
              <ComposeText
                color={colors.onSurface}
                style={{ typography: "titleMedium", fontWeight: "600" }}
              >
                Numbers
              </ComposeText>
            </ListItem.HeadlineContent>

            <ListItem.SupportingContent>
              <ComposeText
                color={colors.onSurfaceVariant}
                style={{ typography: "bodySmall", fontFamily: "monospace", letterSpacing: 1.5 }}
              >
                0-9
              </ComposeText>
            </ListItem.SupportingContent>

            <ListItem.TrailingContent>
              <RNHostView matchContents>
                <SatinSwitch
                  value={withNumbers}
                  onValueChange={onToggleNumbers}
                  accessibilityLabel="Include numbers"
                />
              </RNHostView>
            </ListItem.TrailingContent>
          </ListItem>

          {/* Row 3: Symbols (native Compose ListItem + ripple) */}
          <ListItem
            colors={{ containerColor: colors.surfaceContainer }}
            modifiers={[
              fillMaxWidth(),
              clip(getGroupedItemShape(2, 3)),
              clickable(() => onToggleSymbols(!withSymbols)),
            ]}
          >
            <ListItem.HeadlineContent>
              <ComposeText
                color={colors.onSurface}
                style={{ typography: "titleMedium", fontWeight: "600" }}
              >
                Symbols
              </ComposeText>
            </ListItem.HeadlineContent>

            <ListItem.SupportingContent>
              <ComposeText
                color={colors.onSurfaceVariant}
                style={{ typography: "bodySmall", fontFamily: "monospace", letterSpacing: 1.5 }}
              >
                !@#$%^&*
              </ComposeText>
            </ListItem.SupportingContent>

            <ListItem.TrailingContent>
              <RNHostView matchContents>
                <SatinSwitch
                  value={withSymbols}
                  onValueChange={onToggleSymbols}
                  accessibilityLabel="Include symbols"
                />
              </RNHostView>
            </ListItem.TrailingContent>
          </ListItem>
        </Column>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    gap: 10,
  },
});
