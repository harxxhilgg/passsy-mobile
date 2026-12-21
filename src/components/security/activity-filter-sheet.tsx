import {
  Column,
  Text as ComposeText,
  Host,
  ListItem,
  ModalBottomSheet,
  RNHostView,
  Row,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  fillMaxWidth,
  padding,
  Shapes,
} from "@expo/ui/jetpack-compose/modifiers";
import { LinearGradient } from "expo-linear-gradient";
import { Check, ListFilter } from "lucide-react-native";
import { View } from "react-native";

import { getGroupedItemShape } from "@/components/ui/settings-section";
import { useAppColors } from "@/hooks/use-app-colors";
import type { SecurityActivityAction } from "@/stores/security-activity-store";

export type ActivityFilter = "all" | SecurityActivityAction;

interface ActivityFilterSheetProps {
  visible: boolean;
  selectedFilter: ActivityFilter;
  counts: Record<ActivityFilter, number>;
  onSelectFilter: (filter: ActivityFilter) => void;
  onDismiss: () => void;
}

const FILTER_OPTIONS: { key: ActivityFilter; label: string }[] = [
  { key: "all", label: "All activity" },
  { key: "added", label: "Added" },
  { key: "updated", label: "Updated" },
  { key: "deleted", label: "Deleted" },
];

export function ActivityFilterSheet({
  visible,
  selectedFilter,
  counts,
  onSelectFilter,
  onDismiss,
}: ActivityFilterSheetProps) {
  const { isDark, seedColor, colors, satin } = useAppColors();

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", width: 0, height: 0 }}>
      <Host colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <ModalBottomSheet
          onDismissRequest={onDismiss}
          containerColor={colors.surfaceContainer}
          contentColor={colors.onSurface}
        >
          <Column
            modifiers={[fillMaxWidth(), padding(16, 4, 16, 28)]}
            verticalArrangement={{ spacedBy: 14 }}
          >
            <Row
              modifiers={[fillMaxWidth(), padding(4, 0, 4, 6)]}
              horizontalArrangement={{ spacedBy: 10 }}
              verticalAlignment="center"
            >
              <RNHostView matchContents>
                <ListFilter size={19} color={colors.onSurface} />
              </RNHostView>

              <ComposeText style={{ typography: "titleLarge", fontWeight: "bold" }}>
                Filters
              </ComposeText>
            </Row>

            <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 3 }}>
              {FILTER_OPTIONS.map((option, index) => {
                const isSelected = selectedFilter === option.key;
                return (
                  <ListItem
                    key={option.key}
                    colors={{ containerColor: colors.surfaceContainerHigh }}
                    modifiers={[
                      fillMaxWidth(),
                      clip(getGroupedItemShape(index, FILTER_OPTIONS.length)),
                      clickable(() => {
                        onSelectFilter(option.key);
                        onDismiss();
                      }),
                    ]}
                  >
                    <ListItem.LeadingContent>
                      <RNHostView matchContents>
                        {isSelected ? (
                          <LinearGradient
                            colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
                            start={{ x: 0.5, y: 0 }}
                            end={{ x: 0.5, y: 1 }}
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: 21,
                              borderWidth: 1,
                              borderColor: satin.buttonRim,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Check size={18} color={satin.buttonText} strokeWidth={2.5} />
                          </LinearGradient>
                        ) : (
                          <View
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: 21,
                              borderWidth: 1,
                              borderColor: satin.hairline,
                              backgroundColor: colors.surfaceContainer,
                            }}
                          />
                        )}
                      </RNHostView>
                    </ListItem.LeadingContent>

                    <ListItem.HeadlineContent>
                      <ComposeText
                        style={{
                          typography: "bodyLarge",
                          fontWeight: isSelected ? "bold" : "normal",
                        }}
                      >
                        {option.label}
                      </ComposeText>
                    </ListItem.HeadlineContent>

                    <ListItem.TrailingContent>
                      <Row
                        modifiers={[
                          clip(Shapes.Circle),
                          background(colors.surfaceContainer),
                          padding(10, 4, 10, 4),
                        ]}
                        verticalAlignment="center"
                      >
                        <ComposeText color={colors.onSurface} style={{ typography: "labelMedium" }}>
                          {String(counts[option.key])}
                        </ComposeText>
                      </Row>
                    </ListItem.TrailingContent>
                  </ListItem>
                );
              })}
            </Column>
          </Column>
        </ModalBottomSheet>
      </Host>
    </View>
  );
}
