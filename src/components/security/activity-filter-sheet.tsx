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
  const { isDark, seedColor, colors } = useAppColors();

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
              modifiers={[fillMaxWidth(), padding(4, 0, 4, 8)]}
              horizontalArrangement={{ spacedBy: 10 }}
              verticalAlignment="center"
            >
              <RNHostView matchContents>
                <ListFilter size={18} color={colors.onSurfaceVariant} />
              </RNHostView>

              <ComposeText style={{ typography: "titleMedium" }}>Filters</ComposeText>
            </Row>

            <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 2 }}>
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
                        <View
                          style={{
                            width: 18,
                            height: 18,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {isSelected ? <Check size={16} color={colors.primary} /> : null}
                        </View>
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
