import {
  Button,
  ContainedLoadingIndicator,
  Host,
  LazyColumn,
  PullToRefreshBox,
  RNHostView,
  Shape,
} from "@expo/ui/jetpack-compose";
import { fillMaxSize, fillMaxWidth, size } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { AlertCircle, KeyRound, RefreshCw, SearchX } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, ToastAndroid, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { BeaconDot } from "@/components/ui/beacon-dot";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { Text } from "@/components/ui/text";
import { DeleteRecordDialog } from "@/components/vault/delete-record-dialog";
import { SiteAccountsSheet } from "@/components/vault/site-accounts-sheet";
import { VaultRecordList } from "@/components/vault/vault-record-list";
import { VaultSearchBar } from "@/components/vault/vault-search-bar";
import { useAppColors } from "@/hooks/use-app-colors";
import {
  deleteVaultRecord,
  fetchVaultRecords,
  groupVaultRecords,
  togglePinVaultRecord,
  type VaultRecord,
} from "@/lib/vault";
import { useAuthStore } from "@/stores/auth-store";
import { useSecurityActivityStore } from "@/stores/security-activity-store";
import { useVaultStore } from "@/stores/vault-store";

function formatVaultSyncError(err: unknown): string {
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
  return raw || "Unable to sync vault.";
}

export default function VaultScreen() {
  const { isDark, seedColor, colors } = useAppColors();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;

  const records = useVaultStore((state) => state.records);
  const setRecords = useVaultStore((state) => state.setRecords);
  const upsertRecord = useVaultStore((state) => state.upsertRecord);
  const removeRecord = useVaultStore((state) => state.removeRecord);

  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(userId) && records.length === 0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [selectedSiteKey, setSelectedSiteKey] = useState<string | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<VaultRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const refreshRef = useRef<() => void>(() => {});

  const handleRefresh = useCallback(async () => {
    if (!userId) return;
    setIsRefreshing(true);
    try {
      const data = await fetchVaultRecords(userId);
      setRecords(data);
      setFetchError(null);
    } catch (err) {
      const message = formatVaultSyncError(err);
      setFetchError(message);
      Toast.show({
        type: "offlineError",
        position: "top",
        text1: message,
        text2: useVaultStore.getState().records.length > 0 ? "Showing cached records." : undefined,
        visibilityTime: 6000,
        props: { onRetry: () => refreshRef.current() },
      });
      console.error("Failed to refresh vault records:", err);
    } finally {
      setIsRefreshing(false);
    }
  }, [setRecords, userId]);

  useEffect(() => {
    refreshRef.current = () => {
      void handleRefresh();
    };
  }, [handleRefresh]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let cancelled = false;

    fetchVaultRecords(userId)
      .then((data) => {
        if (!cancelled) {
          setRecords(data);
          setFetchError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const message = formatVaultSyncError(err);
          setFetchError(message);
          Toast.show({
            type: "offlineError",
            position: "top",
            text1: message,
            text2:
              useVaultStore.getState().records.length > 0 ? "Showing cached records." : undefined,
            visibilityTime: 6000,
            props: { onRetry: () => void handleRefresh() },
          });
        }
        console.error("Failed to fetch vault records:", err);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [handleRefresh, setRecords, userId]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return records;
    return records.filter((record) =>
      [record.site, record.email, record.username].some((field) =>
        field?.toLowerCase().includes(query),
      ),
    );
  }, [records, searchQuery]);

  const activeSiteGroup = useMemo(() => {
    if (!selectedSiteKey) return null;
    const { siteGroups } = groupVaultRecords(filteredRecords);
    return siteGroups.find((group) => group.key === selectedSiteKey) ?? null;
  }, [filteredRecords, selectedSiteKey]);

  const handlePressRecord = useCallback((record: VaultRecord) => {
    router.push({ pathname: "/vault/[id]", params: { id: record.id } });
  }, []);

  const handleTogglePin = useCallback(
    async (record: VaultRecord) => {
      const nextPinned = !record.isPinned;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Optimistic update so pinned records immediately move to the top.
      upsertRecord({ ...record, isPinned: nextPinned });

      try {
        const updated = await togglePinVaultRecord(record.id, nextPinned);
        upsertRecord(updated);
      } catch (err) {
        // Revert optimistic update on failure.
        upsertRecord(record);
        if (Platform.OS === "android") {
          ToastAndroid.show(
            err instanceof Error ? err.message : "Failed to update pin state",
            ToastAndroid.SHORT,
          );
        }
      }
    },
    [upsertRecord],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingRecord || isDeleting) return;
    setIsDeleting(true);

    try {
      await deleteVaultRecord(deletingRecord.id);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      useSecurityActivityStore.getState().logActivity({
        recordId: deletingRecord.id,
        site: deletingRecord.site,
        action: "deleted",
        passwordLength: deletingRecord.passwordLength,
      });
      removeRecord(deletingRecord.id);
      setDeletingRecord(null);
      if (Platform.OS === "android") {
        ToastAndroid.show("Record deleted", ToastAndroid.SHORT);
      }
    } catch (err) {
      if (Platform.OS === "android") {
        ToastAndroid.show(
          err instanceof Error ? err.message : "Failed to delete record",
          ToastAndroid.SHORT,
        );
      }
    } finally {
      setIsDeleting(false);
    }
  }, [deletingRecord, isDeleting, removeRecord]);

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.background }}
      className="pt-3"
    >
      <TabTransitionView>
        <View className="flex-1 gap-4">
          <VaultSearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onPressAdd={() => router.push("/vault/form")}
          />

          <View className="flex-row items-center justify-between px-4">
            <Text
              style={{ color: colors.onSurfaceVariant, letterSpacing: 1.5 }}
              className="text-[11px] font-semibold uppercase"
            >
              Saved Records
            </Text>

            <View
              style={{
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.outlineVariant,
                borderWidth: 1,
              }}
              className="flex-row items-center gap-1 rounded-full px-3 py-1"
            >
              <BeaconDot color={colors.primary} size={6} />
              <Text
                style={{ color: colors.onSurface, fontVariant: ["tabular-nums"] }}
                className="text-xs font-medium"
              >
                {`${records.length} saved`}
              </Text>
            </View>
          </View>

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
                verticalArrangement={{ spacedBy: 4 }}
              >
                {isLoading ? (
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
                ) : filteredRecords.length === 0 ? (
                  <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                    <View className="items-center justify-center gap-2 px-6 py-20">
                      {searchQuery.trim() ? (
                        <SearchX size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                      ) : fetchError ? (
                        <AlertCircle size={42} color={colors.error} strokeWidth={1.75} />
                      ) : (
                        <KeyRound size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                      )}
                      <Text
                        style={{ color: colors.onSurface }}
                        className="mt-2 text-lg font-medium"
                      >
                        {searchQuery.trim()
                          ? "No matching records"
                          : fetchError
                            ? "Could not load vault"
                            : "No saved records yet"}
                      </Text>
                      <Text
                        style={{ color: colors.onSurfaceVariant }}
                        className="text-center text-sm"
                      >
                        {searchQuery.trim()
                          ? "Try searching by site, email, or username."
                          : fetchError
                            ? fetchError
                            : "Tap + to save your first credential."}
                      </Text>
                      {!searchQuery.trim() && fetchError ? (
                        <Host
                          matchContents
                          style={{ marginTop: 8 }}
                          colorScheme={isDark ? "dark" : "light"}
                          seedColor={seedColor}
                        >
                          <Button
                            enabled={!isRefreshing}
                            shape={Shape.Pill({})}
                            contentPadding={{ top: 10, bottom: 10, start: 18, end: 18 }}
                            colors={{
                              containerColor: colors.primary,
                              contentColor: colors.onPrimary,
                            }}
                            onClick={() => void handleRefresh()}
                          >
                            <RNHostView matchContents>
                              <View className="flex-row items-center gap-1.5">
                                <RefreshCw size={14} color={colors.onPrimary} />
                                <Text
                                  style={{ color: colors.onPrimary }}
                                  className="text-xs font-semibold"
                                >
                                  Retry
                                </Text>
                              </View>
                            </RNHostView>
                          </Button>
                        </Host>
                      ) : null}
                    </View>
                  </RNHostView>
                ) : (
                  <VaultRecordList
                    records={filteredRecords}
                    onPressRecord={handlePressRecord}
                    onPressSiteGroup={(group) => setSelectedSiteKey(group.key)}
                    onTogglePin={(record) => void handleTogglePin(record)}
                    onEditRecord={(record) =>
                      router.push({ pathname: "/vault/form", params: { id: record.id } })
                    }
                    onDeleteRecord={(record) => setDeletingRecord(record)}
                  />
                )}
              </LazyColumn>
            </PullToRefreshBox>
          </Host>
        </View>
      </TabTransitionView>

      <SiteAccountsSheet
        group={activeSiteGroup}
        onDismiss={() => setSelectedSiteKey(null)}
        onPressRecord={handlePressRecord}
        onTogglePin={(record) => void handleTogglePin(record)}
        onEditRecord={(record) =>
          router.push({ pathname: "/vault/form", params: { id: record.id } })
        }
        onDeleteRecord={(record) => setDeletingRecord(record)}
      />

      <DeleteRecordDialog
        visible={Boolean(deletingRecord)}
        site={deletingRecord?.site ?? ""}
        isDeleting={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onDismiss={() => setDeletingRecord(null)}
      />
    </SafeAreaView>
  );
}
