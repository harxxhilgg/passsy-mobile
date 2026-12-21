import { Host, LoadingIndicator } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { AlertCircle, KeyRound, RefreshCw, SearchX } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, ToastAndroid, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { NativeVaultList, type NativeVaultItem } from "../../../modules/satin-ui";
import { BeaconDot } from "@/components/ui/beacon-dot";
import { SatinButton } from "@/components/ui/satin-button";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { DeleteRecordDialog } from "@/components/vault/delete-record-dialog";
import { SiteAccountsSheet } from "@/components/vault/site-accounts-sheet";
import { VaultSearchBar } from "@/components/vault/vault-search-bar";
import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";
import {
  deleteVaultRecord,
  fetchVaultRecords,
  getCleanDomain,
  getFaviconUrl,
  groupVaultRecords,
  isValidFaviconDomain,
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
  const { isDark, monetActive, seedColor, colors, satin } = useAppColors();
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

  const grouped = useMemo(() => groupVaultRecords(filteredRecords), [filteredRecords]);

  const activeSiteGroup = useMemo(() => {
    if (!selectedSiteKey) return null;
    return grouped.siteGroups.find((group) => group.key === selectedSiteKey) ?? null;
  }, [grouped.siteGroups, selectedSiteKey]);

  const nativeItems = useMemo<NativeVaultItem[]>(() => {
    const toFavicon = (site: string) => {
      const domain = getCleanDomain(site);
      return isValidFaviconDomain(domain) ? getFaviconUrl(domain) : null;
    };

    const pinnedItems: NativeVaultItem[] = grouped.pinned.map((record) => ({
      id: record.id,
      site: record.site,
      subtitle: record.email || record.username || "",
      isPinned: true,
      isGroup: false,
      count: 1,
      faviconUrl: toFavicon(record.site),
    }));

    const accountItems: NativeVaultItem[] = grouped.siteGroups.map((group) => {
      if (group.records.length === 1) {
        const single = group.records[0];
        return {
          id: single.id,
          site: single.site,
          subtitle: single.email || single.username || "",
          isPinned: single.isPinned,
          isGroup: false,
          count: 1,
          faviconUrl: toFavicon(single.site),
        };
      }
      return {
        id: group.key,
        site: group.site,
        subtitle: "",
        isPinned: false,
        isGroup: true,
        count: group.records.length,
        faviconUrl: toFavicon(group.site),
      };
    });

    return [...pinnedItems, ...accountItems];
  }, [grouped]);

  const recordById = useMemo(() => {
    const map = new Map<string, VaultRecord>();
    for (const r of records) map.set(r.id, r);
    return map;
  }, [records]);

  const handlePressRecord = useCallback((record: VaultRecord) => {
    router.push({ pathname: "/vault/[id]", params: { id: record.id } });
  }, []);

  const handleTogglePin = useCallback(
    async (record: VaultRecord) => {
      const nextPinned = !record.isPinned;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      upsertRecord({ ...record, isPinned: nextPinned });

      try {
        const updated = await togglePinVaultRecord(record.id, nextPinned);
        upsertRecord(updated);
      } catch (err) {
        upsertRecord(record);
        ToastAndroid.show(
          err instanceof Error ? err.message : "Failed to update pin state",
          ToastAndroid.SHORT,
        );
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
      ToastAndroid.show("Record deleted", ToastAndroid.SHORT);
    } catch (err) {
      ToastAndroid.show(
        err instanceof Error ? err.message : "Failed to delete record",
        ToastAndroid.SHORT,
      );
    } finally {
      setIsDeleting(false);
    }
  }, [deletingRecord, isDeleting, removeRecord]);

  const topGlow =
    monetActive && isDark
      ? "rgba(255, 255, 255, 0.06)"
      : isDark
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(12, 12, 16, 0.045)";

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        pointerEvents="none"
        colors={[topGlow, "transparent"]}
        style={styles.topGlow}
      />

      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <TabTransitionView>
          <View style={styles.container}>
            <VaultSearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              onPressAdd={() => router.push("/vault/form")}
            />

            <View style={styles.sectionHeader}>
              <Text
                style={{
                  color: colors.onSurfaceVariant,
                  fontFamily: SANS_FONT.semiBold,
                  fontSize: 11,
                  letterSpacing: 1.4,
                  textTransform: "uppercase",
                }}
              >
                Saved Records
              </Text>

              <View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor: colors.surfaceContainer,
                  },
                ]}
              >
                <BeaconDot color={colors.primary} size={6} />
                <Text
                  style={{
                    color: colors.onSurface,
                    fontFamily: SANS_FONT.medium,
                    fontSize: 11.5,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {`${records.length} saved`}
                </Text>
              </View>
            </View>

            {isLoading ? (
              <View style={styles.centerState}>
                <Host
                  style={{ width: 44, height: 44 }}
                  colorScheme={isDark ? "dark" : "light"}
                  seedColor={seedColor}
                >
                  <LoadingIndicator color={colors.primary} modifiers={[size(36, 36)]} />
                </Host>
              </View>
            ) : filteredRecords.length === 0 ? (
              <View style={styles.emptyState}>
                {searchQuery.trim() ? (
                  <SearchX size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                ) : fetchError ? (
                  <AlertCircle size={42} color={colors.error} strokeWidth={1.75} />
                ) : (
                  <KeyRound size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                )}
                <Text
                  style={{
                    color: colors.onSurface,
                    fontFamily: SANS_FONT.semiBold,
                    fontSize: 17,
                    marginTop: 8,
                  }}
                >
                  {searchQuery.trim()
                    ? "No matching records"
                    : fetchError
                      ? "Could not load vault"
                      : "No saved records yet"}
                </Text>
                <Text
                  style={{
                    color: colors.onSurfaceVariant,
                    fontFamily: SANS_FONT.regular,
                    fontSize: 13.5,
                    textAlign: "center",
                    lineHeight: 19,
                  }}
                >
                  {searchQuery.trim()
                    ? "Try searching by site, email, or username."
                    : fetchError
                      ? fetchError
                      : "Tap + to save your first credential."}
                </Text>
                {!searchQuery.trim() && fetchError ? (
                  <View style={styles.retryWrap}>
                    <SatinButton
                      label="Retry"
                      height={44}
                      isLoading={isRefreshing}
                      onPress={() => void handleRefresh()}
                      leading={<RefreshCw size={15} color={satin.buttonText} strokeWidth={2} />}
                    />
                  </View>
                ) : null}
              </View>
            ) : (
              <NativeVaultList
                items={nativeItems}
                isRefreshing={isRefreshing}
                isDark={isDark}
                useDynamic={monetActive}
                style={styles.listFlex}
                onRefresh={() => void handleRefresh()}
                onPressRecord={(event) => {
                  const rec = recordById.get(event.nativeEvent.id);
                  if (rec) handlePressRecord(rec);
                }}
                onPressGroup={(event) => setSelectedSiteKey(event.nativeEvent.key)}
                onTogglePin={(event) => {
                  const rec = recordById.get(event.nativeEvent.id);
                  if (rec) void handleTogglePin(rec);
                }}
                onEdit={(event) =>
                  router.push({ pathname: "/vault/form", params: { id: event.nativeEvent.id } })
                }
                onDelete={(event) => {
                  const rec = recordById.get(event.nativeEvent.id);
                  if (rec) setDeletingRecord(rec);
                }}
              />
            )}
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    gap: 16,
    paddingTop: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  listFlex: {
    flex: 1,
  },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 96,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 28,
    paddingBottom: 96,
  },
  retryWrap: {
    width: 140,
    marginTop: 12,
  },
});
