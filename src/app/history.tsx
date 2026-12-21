import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { HistoryListView, type NativeHistoryItem } from "../../modules/history-list";
import {
  ActivityFilterSheet,
  type ActivityFilter,
} from "@/components/security/activity-filter-sheet";
import { UNDO_TOAST_DURATION_MS } from "@/components/security/history-undo-toast";
import { useAppColors } from "@/hooks/use-app-colors";
import { formatRelativeActivityTime } from "@/lib/security";
import { getCleanDomain, getFaviconUrl, isValidFaviconDomain } from "@/lib/vault";
import {
  useSecurityActivityStore,
  type SecurityActivityAction,
} from "@/stores/security-activity-store";

const ACTION_BADGE_LABELS: Record<SecurityActivityAction, string> = {
  added: "Added",
  updated: "Updated",
  deleted: "Deleted",
};

function formatHistorySyncError(err: unknown): string {
  const raw = err instanceof Error ? err.message : "";
  const lower = raw.toLowerCase();
  if (
    lower.includes("unknownhostexception") ||
    lower.includes("network request failed") ||
    lower.includes("failed to fetch") ||
    lower.includes("fetch failed")
  ) {
    return "You're offline.";
  }
  return raw || "Unable to sync activity.";
}

export default function HistoryScreen() {
  const { isDark, colors } = useAppColors();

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

  const refreshRef = useRef<() => void>(() => {});

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await syncActivities({ force: true });
    } catch (err) {
      Toast.show({
        type: "offlineError",
        position: "top",
        text1: formatHistorySyncError(err),
        text2: "Showing cached activity.",
        visibilityTime: 6000,
        props: { onRetry: () => refreshRef.current() },
      });
    } finally {
      setIsRefreshing(false);
    }
  }, [syncActivities]);

  useEffect(() => {
    refreshRef.current = () => {
      void handleRefresh();
    };
  }, [handleRefresh]);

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
