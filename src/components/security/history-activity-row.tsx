import * as Haptics from "expo-haptics";
import { Trash2 } from "lucide-react-native";
import { Pressable, View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Reanimated, {
  Extrapolation,
  FadeOut,
  interpolate,
  LinearTransition,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Text } from "@/components/ui/text";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatRelativeActivityTime } from "@/lib/security";
import type { SecurityActivity, SecurityActivityAction } from "@/stores/security-activity-store";

type AppColors = ReturnType<typeof useAppColors>["colors"];

const ACTION_BADGE_LABELS: Record<SecurityActivityAction, string> = {
  added: "Added",
  updated: "Updated",
  deleted: "Deleted",
};

const DELETE_ACTION_WIDTH = 86;
const PARTIAL_SWIPE_THRESHOLD = 44;
const FULL_SWIPE_RATIO = 0.55;

interface HistoryActivityRowProps {
  item: SecurityActivity;
  index: number;
  totalCount: number;
  isDark: boolean;
  colors: AppColors;
  onDelete: (item: SecurityActivity) => void;
}

function getGroupedContainerRadii(index: number, count: number): ViewStyle {
  if (count <= 1) {
    return { borderRadius: 20 };
  }
  if (index === 0) {
    return {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      borderBottomLeftRadius: 4,
      borderBottomRightRadius: 4,
    };
  }
  if (index === count - 1) {
    return {
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    };
  }
  return { borderRadius: 4 };
}

function getBadgeStyle(action: SecurityActivityAction, isDark: boolean) {
  if (action === "added") {
    return {
      bg: isDark ? "rgba(74, 222, 128, 0.14)" : "rgba(22, 163, 74, 0.12)",
      fg: isDark ? "#6EE7B7" : "#15803D",
    };
  }
  if (action === "updated") {
    return {
      bg: isDark ? "rgba(96, 165, 250, 0.14)" : "rgba(37, 99, 235, 0.10)",
      fg: isDark ? "#93C5FD" : "#1D4ED8",
    };
  }
  return {
    bg: isDark ? "rgba(242, 184, 181, 0.15)" : "rgba(179, 38, 30, 0.10)",
    fg: isDark ? "#F2B8B5" : "#B3261E",
  };
}

/**
 * Read-only history item row.
 * Partial swipe left reveals the Delete button; full swipe left deletes immediately.
 */
export function HistoryActivityRow({
  item,
  index,
  totalCount,
  isDark,
  colors,
  onDelete,
}: HistoryActivityRowProps) {
  const badge = getBadgeStyle(item.action, isDark);
  const timeLabel = formatRelativeActivityTime(item.timestamp);
  const radiiStyle = getGroupedContainerRadii(index, totalCount);

  const rowWidth = useSharedValue(340);
  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);
  const hasDeleted = useSharedValue(false);
  const didVibrateFull = useSharedValue(false);

  const triggerHaptic = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const triggerDelete = () => {
    onDelete(item);
  };

  const handleDeletePress = () => {
    if (hasDeleted.value) {
      return;
    }
    hasDeleted.value = true;
    triggerHaptic();
    const width = rowWidth.value || 340;
    translateX.value = withTiming(-width, { duration: 150 }, (finished) => {
      if (finished) {
        runOnJS(triggerDelete)();
      }
    });
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    if (width > 0) {
      rowWidth.value = width;
    }
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-10, 10])
    .onStart(() => {
      startX.value = translateX.value;
      didVibrateFull.value = false;
    })
    .onUpdate((event) => {
      const width = rowWidth.value || 340;
      const next = startX.value + event.translationX;
      const clamped = Math.min(0, Math.max(-width, next));
      translateX.value = clamped;

      const isPastFull = clamped <= -width * FULL_SWIPE_RATIO;
      if (isPastFull && !didVibrateFull.value) {
        didVibrateFull.value = true;
        runOnJS(triggerHaptic)();
      } else if (!isPastFull && didVibrateFull.value) {
        didVibrateFull.value = false;
      }
    })
    .onEnd(() => {
      const width = rowWidth.value || 340;
      const current = translateX.value;

      if (current <= -width * FULL_SWIPE_RATIO) {
        if (hasDeleted.value) {
          return;
        }
        hasDeleted.value = true;
        if (!didVibrateFull.value) {
          didVibrateFull.value = true;
          runOnJS(triggerHaptic)();
        }
        translateX.value = withTiming(-width, { duration: 160 }, (finished) => {
          if (finished) {
            runOnJS(triggerDelete)();
          }
        });
      } else if (current <= -PARTIAL_SWIPE_THRESHOLD) {
        translateX.value = withTiming(-DELETE_ACTION_WIDTH, { duration: 180 });
      } else {
        translateX.value = withTiming(0, { duration: 180 });
      }
    });

  const animatedRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const animatedDeleteBgStyle = useAnimatedStyle(() => {
    const revealed = -translateX.value;
    return {
      opacity: revealed > 0.5 ? 1 : 0,
      width: revealed + 24,
    };
  });

  const animatedDeleteContentStyle = useAnimatedStyle(() => {
    const revealed = -translateX.value;
    const scale = interpolate(revealed, [16, DELETE_ACTION_WIDTH], [0.85, 1], Extrapolation.CLAMP);
    const opacity = interpolate(
      revealed,
      [12, DELETE_ACTION_WIDTH * 0.7],
      [0, 1],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <Reanimated.View
      onLayout={handleLayout}
      layout={LinearTransition.duration(200)}
      exiting={FadeOut.duration(160)}
      style={[
        radiiStyle,
        {
          width: "100%",
          overflow: "hidden",
          backgroundColor: colors.surfaceContainer,
        },
      ]}
    >
      <Reanimated.View
        style={[
          animatedDeleteBgStyle,
          {
            position: "absolute",
            top: 0,
            bottom: 0,
            right: 0,
            backgroundColor: colors.error,
            alignItems: "flex-end",
          },
        ]}
      >
        <View
          style={{
            width: DELETE_ACTION_WIDTH,
            height: "100%",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Pressable
            onPress={handleDeletePress}
            android_ripple={{ color: "rgba(255, 255, 255, 0.22)" }}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${item.site} from history`}
            style={{
              width: "100%",
              height: "100%",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Reanimated.View
              style={[
                animatedDeleteContentStyle,
                { alignItems: "center", justifyContent: "center", gap: 3 },
              ]}
            >
              <Trash2 size={18} color={colors.onError} strokeWidth={2} />
              <Text style={{ color: colors.onError }} className="text-[11px] font-semibold">
                Delete
              </Text>
            </Reanimated.View>
          </Pressable>
        </View>
      </Reanimated.View>

      <GestureDetector gesture={panGesture}>
        <Reanimated.View
          style={[
            radiiStyle,
            animatedRowStyle,
            {
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              paddingHorizontal: 16,
              paddingVertical: 13,
              backgroundColor: colors.surfaceContainer,
            },
          ]}
        >
          <VaultFavicon site={item.site} />

          <View style={{ flex: 1, gap: 4 }}>
            <Text
              numberOfLines={1}
              style={{ color: colors.onSurface }}
              className="text-base font-medium"
            >
              {item.site}
            </Text>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View
                style={{
                  backgroundColor: badge.bg,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 9999,
                }}
              >
                <Text style={{ color: badge.fg }} className="text-[11px] font-bold">
                  {ACTION_BADGE_LABELS[item.action]}
                </Text>
              </View>
            </View>
          </View>

          <Text style={{ color: colors.onSurfaceVariant }} className="text-xs font-medium">
            {timeLabel}
          </Text>
        </Reanimated.View>
      </GestureDetector>
    </Reanimated.View>
  );
}
