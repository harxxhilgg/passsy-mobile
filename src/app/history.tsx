import {
  ContainedLoadingIndicator,
  Host,
  RNHostView,
  Row,
  Text as ComposeText,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  padding,
  Shapes,
  size,
} from "@expo/ui/jetpack-compose/modifiers";
import { History, ListFilter } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Platform, RefreshControl, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { HistoryListView, type NativeHistoryItem } from "../../modules/history-list";
import {
  ActivityFilterSheet,
  type ActivityFilter,
} from "@/components/security/activity-filter-sheet";
import { HistoryActivityRow } from "@/components/security/history-activity-row";
import { UNDO_TOAST_DURATION_MS } from "@/components/security/history-undo-toast";
import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatRelativeActivityTime } from "@/lib/security";
import { getCleanDomain, getFaviconUrl, isValidFaviconDomain } from "@/lib/vault";
import {
  useSecurityActivityStore,
  type SecurityActivity,
  type SecurityActivityAction,
} from "@/stores/security-activity-store";

const ACTION_BADGE_LABELS: Record<SecurityActivityAction, string> = {
  added: "Added",
  updated: "Updated",
  deleted: "Deleted",
};

export default function HistoryScreen() {
  const { isDark, seedColor, colors } = useAppColors();

  const activities = useSecurityActivityStore((state) => state.activities);
  const isSyncing = useSecurityActivityStore((state) => state.isSyncing);
  const syncActivities = useSecurityActivityStore((state) => state.syncActivities);
  const removeActivity = useSecurityActivityStore((state) => state.removeActivity);
  const restoreActivity = useSecurityActivityStore((state) => state.restoreActivity);

  const [selectedFilter, setSelectedFilter] = useState<ActivityFilter>("all");
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    void syncActivities();
  }, [syncActivities]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await syncActivities({ force: true });
    } finally {
      setIsRefreshing(false);
    }
  }, [syncActivities]);

  const counts = useMemo<Record<ActivityFilter, number>>(
    () => ({
      all: activities.length,
      added: activities.filter((item) => item.action === "added").length,
      updated: activities.filter((item) => item.action === "updated").length,
      deleted: activities.filter((item) => item.action === "deleted").length,
    }),
    [activities],
  );

  const filteredActivities = useMemo(() => {
    if (selectedFilter === "all") {
      return activities;
    }
    return activities.filter((item) => item.action === selectedFilter);
  }, [activities, selectedFilter]);

  const handleDeleteById = useCallback(
    (id: string) => {
      const result = removeActivity(id);
      if (!result) {
        return;
      }

      Toast.show({
        type: "historyUndo",
        position: "bottom",
        bottomOffset: 24,
        visibilityTime: UNDO_TOAST_DURATION_MS,
        text1: `Removed "${result.removed.site}"`,
        props: {
          toastKey: `${result.removed.id}-${Date.now()}`,
          onUndo: () => {
            restoreActivity(result.removed, result.index);
          },
        },
      });
    },
    [removeActivity, restoreActivity],
  );

  const handleDeleteActivity = useCallback(
    (item: SecurityActivity) => {
      handleDeleteById(item.id);
    },
    [handleDeleteById],
  );

  const isFiltered = selectedFilter !== "all";
  const filterLabel = isFiltered ? ACTION_BADGE_LABELS[selectedFilter] : null;

  const nativeItems = useMemo<NativeHistoryItem[]>(
    () =>
      filteredActivities.map((item) => {
        const domain = getCleanDomain(item.site);
        return {
          id: item.id,
          site: item.site,
          action: item.action,
          timeLabel: formatRelativeActivityTime(item.timestamp),
          faviconUrl: isValidFaviconDomain(domain) ? getFaviconUrl(domain) : null,
        };
      }),
    [filteredActivities],
  );

  const nativeColors = useMemo(
    () => ({
      background: colors.background,
      surfaceContainer: colors.surfaceContainer,
      surfaceContainerHigh: colors.surfaceContainerHigh,
      surfaceContainerHighest: colors.surfaceContainerHighest,
      onSurface: colors.onSurface,
      onSurfaceVariant: colors.onSurfaceVariant,
      outlineVariant: colors.outlineVariant,
      primary: colors.primary,
      error: colors.error,
      onError: colors.onError,
      addedBg: isDark ? "rgba(74, 222, 128, 0.14)" : "rgba(22, 163, 74, 0.12)",
      addedFg: isDark ? "#6EE7B7" : "#15803D",
      updatedBg: isDark ? "rgba(96, 165, 250, 0.14)" : "rgba(37, 99, 235, 0.10)",
      updatedFg: isDark ? "#93C5FD" : "#1D4ED8",
      deletedBg: isDark ? "rgba(242, 184, 181, 0.15)" : "rgba(179, 38, 30, 0.10)",
      deletedFg: isDark ? "#F2B8B5" : "#B3261E",
    }),
    [colors, isDark],
  );

  if (Platform.OS === "android") {
    return (
      <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.background }}>
        <HistoryListView
          style={{ flex: 1 }}
          items={nativeItems}
          isRefreshing={isRefreshing}
          isSyncing={isSyncing}
          isFiltered={isFiltered}
          filterLabel={filterLabel}
          colors={nativeColors}
          onRefresh={() => void handleRefresh()}
          onDelete={handleDeleteById}
          onOpenFilter={() => setFilterSheetVisible(true)}
        />

        <ActivityFilterSheet
          visible={filterSheetVisible}
          selectedFilter={selectedFilter}
          counts={counts}
          onSelectFilter={setSelectedFilter}
          onDismiss={() => setFilterSheetVisible(false)}
        />
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1 }}>
          <FlatList
            data={filteredActivities}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={() => void handleRefresh()}
                tintColor={colors.primary}
                colors={[colors.primary]}
                progressBackgroundColor={colors.surfaceContainerHighest}
              />
            }
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 8,
              paddingBottom: 32,
            }}
            ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
            ListHeaderComponent={
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingLeft: 2,
                  paddingTop: 4,
                  paddingBottom: 14,
                }}
              >
                <Text
                  style={{ color: colors.onSurfaceVariant }}
                  className="text-xs font-bold tracking-wide"
                >
                  RECENT ACTIVITY
                </Text>

                <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
                  <Row
                    modifiers={[
                      clip(Shapes.Circle),
                      background(
                        isFiltered ? colors.surfaceContainerHigh : colors.surfaceContainer,
                      ),
                      clickable(() => setFilterSheetVisible(true)),
                      padding(22, 8, 22, 8),
                    ]}
                    horizontalArrangement={{ spacedBy: 6 }}
                    verticalAlignment="center"
                  >
                    {isFiltered ? (
                      <ComposeText color={colors.onSurface} style={{ typography: "labelMedium" }}>
                        {ACTION_BADGE_LABELS[selectedFilter]}
                      </ComposeText>
                    ) : null}
                    <RNHostView matchContents>
                      <ListFilter
                        size={14}
                        color={isFiltered ? colors.onSurface : colors.onSurfaceVariant}
                      />
                    </RNHostView>
                  </Row>
                </Host>
              </View>
            }
            ListEmptyComponent={
              isSyncing && activities.length === 0 ? (
                <View className="items-center justify-center py-20">
                  <Host
                    style={{ width: 48, height: 48 }}
                    colorScheme={isDark ? "dark" : "light"}
                    seedColor={seedColor}
                  >
                    <ContainedLoadingIndicator color={colors.primary} modifiers={[size(40, 40)]} />
                  </Host>
                </View>
              ) : (
                <View className="items-center justify-center gap-2 px-6 py-20">
                  <History size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                  <Text style={{ color: colors.onSurface }} className="mt-2 text-lg font-medium">
                    No activity yet
                  </Text>
                  <Text style={{ color: colors.onSurfaceVariant }} className="text-center text-sm">
                    Password additions, updates, and deletions will appear here.
                  </Text>
                </View>
              )
            }
            renderItem={({ item, index }) => (
              <HistoryActivityRow
                item={item}
                index={index}
                totalCount={filteredActivities.length}
                isDark={isDark}
                colors={colors}
                onDelete={handleDeleteActivity}
              />
            )}
          />
        </View>

        <ActivityFilterSheet
          visible={filterSheetVisible}
          selectedFilter={selectedFilter}
          counts={counts}
          onSelectFilter={setSelectedFilter}
          onDismiss={() => setFilterSheetVisible(false)}
        />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}
