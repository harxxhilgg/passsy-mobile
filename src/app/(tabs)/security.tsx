import {
  Column,
  Text as ComposeText,
  ContainedLoadingIndicator,
  Host,
  LazyColumn,
  PullToRefreshBox,
  RNHostView,
  Row,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  fillMaxSize,
  fillMaxWidth,
  padding,
  Shapes,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { router } from "expo-router";
import { ListFilter, ShieldCheck } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ActivityFilterSheet,
  type ActivityFilter,
} from "@/components/security/activity-filter-sheet";
import { SecurityScoreRing } from "@/components/security/security-score-ring";
import { getGroupedItemShape } from "@/components/ui/settings-section";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { Text } from "@/components/ui/text";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import { calculateVaultSecurityScore, formatRelativeActivityTime } from "@/lib/security";
import { fetchVaultRecords } from "@/lib/vault";
import { useAuthStore } from "@/stores/auth-store";
import {
  useSecurityActivityStore,
  type SecurityActivityAction,
} from "@/stores/security-activity-store";
import { useVaultStore } from "@/stores/vault-store";

const ACTION_BADGE_LABELS: Record<SecurityActivityAction, string> = {
  added: "Added",
  updated: "Updated",
  deleted: "Deleted",
};

export default function SecurityScreen() {
  const { isDark, seedColor, colors } = useAppColors();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;

  const records = useVaultStore((state) => state.records);
  const setRecords = useVaultStore((state) => state.setRecords);

  const activities = useSecurityActivityStore((state) => state.activities);
  const seedFromRecords = useSecurityActivityStore((state) => state.seedFromRecords);

  const [isLoading, setIsLoading] = useState(Boolean(userId) && records.length === 0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<ActivityFilter>("all");
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);

  const handleRefresh = useCallback(async () => {
    if (!userId) return;
    setIsRefreshing(true);
    try {
      const fetched = await fetchVaultRecords(userId);
      setRecords(fetched);
    } catch (err) {
      console.error("Failed to refresh security view:", err);
    } finally {
      setIsRefreshing(false);
    }
  }, [setRecords, userId]);

  useEffect(() => {
    if (!userId || records.length > 0) {
      return;
    }

    let cancelled = false;

    fetchVaultRecords(userId)
      .then((fetched) => {
        if (!cancelled) {
          setRecords(fetched);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch vault records in Security:", err);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [records.length, setRecords, userId]);

  useEffect(() => {
    if (activities.length === 0 && records.length > 0) {
      seedFromRecords(records);
    }
  }, [activities.length, records, seedFromRecords]);

  const securityScore = useMemo(() => calculateVaultSecurityScore(records), [records]);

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

  const recordIds = useMemo(() => new Set(records.map((r) => r.id)), [records]);

  const getBadgeStyle = (action: SecurityActivityAction) => {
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
  };

  const isFiltered = selectedFilter !== "all";
  const showLoading = isLoading && records.length === 0 && Boolean(userId);

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.background }}
      className="pt-3"
    >
      <TabTransitionView>
        <View className="flex-1 gap-3">
          <Host style={{ flex: 1 }} colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
            <PullToRefreshBox
              isRefreshing={isRefreshing}
              onRefresh={() => void handleRefresh()}
              contentAlignment="topCenter"
              modifiers={[fillMaxSize()]}
              indicator={{
                color: colors.primary,
                containerColor: colors.surfaceContainerHighest,
              }}
            >
              <LazyColumn
                modifiers={[fillMaxSize()]}
                contentPadding={{ start: 16, end: 16, bottom: 32 }}
                verticalArrangement={{ spacedBy: 2 }}
              >
                {showLoading ? (
                  <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                    <View className="items-center justify-center py-16">
                      <Host
                        style={{ width: 48, height: 48 }}
                        colorScheme={isDark ? "dark" : "light"}
                        seedColor={seedColor}
                      >
                        <ContainedLoadingIndicator
                          color={colors.primary}
                          modifiers={[size(40, 40)]}
                        />
                      </Host>
                    </View>
                  </RNHostView>
                ) : (
                  <>
                    <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                      <View className="pb-4 pt-1">
                        <SecurityScoreRing score={securityScore} securedCount={records.length} />
                      </View>
                    </RNHostView>

                    <Row
                      modifiers={[fillMaxWidth(), padding(2, 4, 0, 10)]}
                      horizontalArrangement="spaceBetween"
                      verticalAlignment="center"
                    >
                      <ComposeText
                        color={colors.onSurfaceVariant}
                        style={{ typography: "labelMedium", fontWeight: "bold" }}
                      >
                        RECENT ACTIVITY
                      </ComposeText>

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
                          <ComposeText
                            color={colors.onSurface}
                            style={{ typography: "labelMedium" }}
                          >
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
                    </Row>

                    {filteredActivities.length === 0 ? (
                      <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                        <View
                          style={{ backgroundColor: colors.surfaceContainer }}
                          className="items-center gap-2 rounded-[20px] px-5 py-8"
                        >
                          <ShieldCheck size={24} color={colors.onSurfaceVariant} />
                          <Text
                            style={{ color: colors.onSurface }}
                            className="text-sm font-semibold"
                          >
                            No activity yet
                          </Text>
                          <Text
                            style={{ color: colors.onSurfaceVariant }}
                            className="text-center text-xs"
                          >
                            Password additions, updates, and deletions will appear here.
                          </Text>
                        </View>
                      </RNHostView>
                    ) : (
                      filteredActivities.map((item, index) => {
                        const badge = getBadgeStyle(item.action);
                        const canOpen = item.action !== "deleted" && recordIds.has(item.recordId);
                        const dotCount = Math.max(6, Math.min(12, item.passwordLength || 8));
                        const timeLabel = formatRelativeActivityTime(item.timestamp);

                        return (
                          <Row
                            key={item.id}
                            modifiers={[
                              fillMaxWidth(),
                              clip(getGroupedItemShape(index, filteredActivities.length)),
                              background(colors.surfaceContainer),
                              ...(canOpen
                                ? [
                                    clickable(() =>
                                      router.push({
                                        pathname: "/vault/[id]",
                                        params: { id: item.recordId },
                                      }),
                                    ),
                                  ]
                                : []),
                              padding(16, 13, 16, 13),
                            ]}
                            horizontalArrangement={{ spacedBy: 14 }}
                            verticalAlignment="center"
                          >
                            <RNHostView matchContents>
                              <VaultFavicon site={item.site} />
                            </RNHostView>

                            <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 4 }}>
                              <ComposeText style={{ typography: "titleMedium" }}>
                                {item.site}
                              </ComposeText>

                              <Row
                                horizontalArrangement={{ spacedBy: 8 }}
                                verticalAlignment="center"
                              >
                                <Row
                                  modifiers={[
                                    clip(Shapes.Circle),
                                    background(badge.bg),
                                    padding(8, 2, 8, 2),
                                  ]}
                                  verticalAlignment="center"
                                >
                                  <ComposeText
                                    color={badge.fg}
                                    style={{ typography: "labelSmall", fontWeight: "bold" }}
                                  >
                                    {ACTION_BADGE_LABELS[item.action]}
                                  </ComposeText>
                                </Row>

                                <ComposeText
                                  color={colors.onSurfaceVariant}
                                  style={{
                                    typography: "bodySmall",
                                    letterSpacing: item.action === "deleted" ? 0 : 2.5,
                                  }}
                                >
                                  {item.action === "deleted" ? "Removed" : "•".repeat(dotCount)}
                                </ComposeText>
                              </Row>
                            </Column>

                            <ComposeText
                              color={colors.onSurfaceVariant}
                              style={{ typography: "labelMedium" }}
                            >
                              {timeLabel}
                            </ComposeText>
                          </Row>
                        );
                      })
                    )}
                  </>
                )}
              </LazyColumn>
            </PullToRefreshBox>
          </Host>
        </View>
      </TabTransitionView>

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
