import {
  Text as ComposeText,
  ListItem,
  RNHostView,
  Row,
  Slider,
  Switch,
} from "@expo/ui/jetpack-compose";
import { clickable, clip, fillMaxWidth, padding } from "@expo/ui/jetpack-compose/modifiers";
import { View } from "react-native";

import { getGroupedItemShape, SettingsSection } from "@/components/ui/settings-section";
import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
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
  const { colors } = useAppColors();

  return (
    <SettingsSection title="Parameters">
      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[fillMaxWidth(), clip(getGroupedItemShape(0, 3)), padding(0, 2, 0, 2)]}
      >
        <ListItem.HeadlineContent>
          <Row
            modifiers={[fillMaxWidth()]}
            horizontalArrangement="spaceBetween"
            verticalAlignment="center"
          >
            <ComposeText style={{ fontWeight: "600" }}>Length</ComposeText>

            <RNHostView matchContents>
              <View
                style={{ backgroundColor: colors.surfaceContainerHigh }}
                className="min-w-[40px] items-center rounded-lg px-2.5 py-1"
              >
                <Text
                  style={{ color: colors.onSurface, fontFamily: "monospace" }}
                  className="text-xs font-semibold"
                >
                  {length}
                </Text>
              </View>
            </RNHostView>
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
              inactiveTrackColor: colors.surfaceContainerHigh,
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

      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[
          fillMaxWidth(),
          clip(getGroupedItemShape(1, 3)),
          padding(0, 2, 0, 2),
          clickable(() => onToggleNumbers(!withNumbers)),
        ]}
      >
        <ListItem.HeadlineContent>
          <ComposeText style={{ fontWeight: "600" }}>Numbers</ComposeText>
        </ListItem.HeadlineContent>

        <ListItem.SupportingContent>
          <ComposeText
            color={colors.onSurfaceVariant}
            style={{ typography: "bodySmall", letterSpacing: 1.5 }}
          >
            0-9
          </ComposeText>
        </ListItem.SupportingContent>

        <ListItem.TrailingContent>
          <Switch value={withNumbers} onCheckedChange={onToggleNumbers} />
        </ListItem.TrailingContent>
      </ListItem>

      <ListItem
        colors={{ containerColor: colors.surfaceContainer }}
        modifiers={[
          fillMaxWidth(),
          clip(getGroupedItemShape(2, 3)),
          padding(0, 2, 0, 2),
          clickable(() => onToggleSymbols(!withSymbols)),
        ]}
      >
        <ListItem.HeadlineContent>
          <ComposeText style={{ fontWeight: "600" }}>Symbols</ComposeText>
        </ListItem.HeadlineContent>

        <ListItem.SupportingContent>
          <ComposeText
            color={colors.onSurfaceVariant}
            style={{ typography: "bodySmall", letterSpacing: 1.5 }}
          >
            !@#$%^&amp;*
          </ComposeText>
        </ListItem.SupportingContent>

        <ListItem.TrailingContent>
          <Switch value={withSymbols} onCheckedChange={onToggleSymbols} />
        </ListItem.TrailingContent>
      </ListItem>
    </SettingsSection>
  );
}
