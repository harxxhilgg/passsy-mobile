import { Host, LazyColumn, PullToRefreshBox, RNHostView } from "@expo/ui/jetpack-compose";
import { fillMaxSize, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";
import { KeyRound, SearchX } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Platform, ToastAndroid, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Text } from "@/components/ui/text";
import { DeleteRecordDialog } from "@/components/vault/delete-record-dialog";
import { SavePasswordSheet } from "@/components/vault/save-password-sheet";
import { VaultRecordList } from "@/components/vault/vault-record-list";
import { VaultSearchBar } from "@/components/vault/vault-search-bar";
import { useAppColors } from "@/hooks/use-app-colors";
import {
  deleteVaultRecord,
  fetchVaultRecords,
  sortVaultRecords,
  togglePinVaultRecord,
  type VaultRecord,
} from "@/lib/vault";
import { useAuthStore } from "@/stores/auth-store";

export default function VaultScreen() {
  const { isDark, seedColor, colors } = useAppColors();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;

  const [records, setRecords] = useState<VaultRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaveSheetOpen, setIsSaveSheetOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<VaultRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<VaultRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleRefresh = useCallback(async () => {
    if (!userId) return;
    setIsRefreshing(true);
    try {
      const data = await fetchVaultRecords(userId);
      setRecords(data);
    } catch (err) {
      console.error("Failed to refresh vault records:", err);
    } finally {
      setIsRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let cancelled = false;

    fetchVaultRecords(userId)
      .then((data) => {
        if (!cancelled) {
          setRecords(data);
        }
      })
      .catch((err) => {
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
  }, [userId]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return records;
    return records.filter((record) => record.site.toLowerCase().includes(query));
  }, [records, searchQuery]);

  const handlePressRecord = useCallback((_record: VaultRecord) => {
    // Detail screen navigation will be added next.
  }, []);

  const handleTogglePin = useCallback(async (record: VaultRecord) => {
    const nextPinned = !record.isPinned;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Optimistic update so pinned records immediately move to the top.
    setRecords((prev) =>
      sortVaultRecords(
        prev.map((item) => (item.id === record.id ? { ...item, isPinned: nextPinned } : item)),
      ),
    );

    try {
      const updated = await togglePinVaultRecord(record.id, nextPinned);
      setRecords((prev) =>
        sortVaultRecords(prev.map((item) => (item.id === updated.id ? updated : item))),
      );
    } catch (err) {
      // Revert optimistic update on failure.
      setRecords((prev) =>
        sortVaultRecords(
          prev.map((item) =>
            item.id === record.id ? { ...item, isPinned: record.isPinned } : item,
          ),
        ),
      );
      if (Platform.OS === "android") {
        ToastAndroid.show(
          err instanceof Error ? err.message : "Failed to update pin state",
          ToastAndroid.SHORT,
        );
      }
    }
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingRecord || isDeleting) return;
    setIsDeleting(true);

    try {
      await deleteVaultRecord(deletingRecord.id);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setRecords((prev) => prev.filter((item) => item.id !== deletingRecord.id));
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
  }, [deletingRecord, isDeleting]);

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.background }}
      className="pt-3"
    >
      <View className="flex-1 gap-4">
        <VaultSearchBar
          onChangeText={setSearchQuery}
          onPressAdd={() => {
            setEditingRecord(null);
            setIsSaveSheetOpen(true);
          }}
        />

        <View className="items-end px-5">
          <Text style={{ color: colors.onSurfaceVariant }} className="text-xs font-medium">
            {`Total saved: ${records.length}`}
          </Text>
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
              verticalArrangement={{ spacedBy: 2 }}
            >
              {isLoading ? (
                <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                  <View className="items-center justify-center py-16">
                    <ActivityIndicator size="small" color={colors.primary} />
                  </View>
                </RNHostView>
              ) : filteredRecords.length === 0 ? (
                <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                  <View className="items-center justify-center gap-2 px-6 py-20">
                    {searchQuery.trim() ? (
                      <SearchX size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                    ) : (
                      <KeyRound size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                    )}
                    <Text style={{ color: colors.onSurface }} className="mt-2 text-lg font-medium">
                      {searchQuery.trim() ? "No matching records" : "No saved records yet"}
                    </Text>
                    <Text
                      style={{ color: colors.onSurfaceVariant }}
                      className="text-center text-sm"
                    >
                      {searchQuery.trim()
                        ? "Try searching by site name or domain."
                        : "Tap + to save your first credential."}
                    </Text>
                  </View>
                </RNHostView>
              ) : (
                <VaultRecordList
                  records={filteredRecords}
                  onPressRecord={handlePressRecord}
                  onTogglePin={(record) => void handleTogglePin(record)}
                  onEditRecord={(record) => {
                    setEditingRecord(record);
                    setIsSaveSheetOpen(true);
                  }}
                  onDeleteRecord={(record) => setDeletingRecord(record)}
                />
              )}
            </LazyColumn>
          </PullToRefreshBox>
        </Host>
      </View>

      <SavePasswordSheet
        visible={isSaveSheetOpen}
        record={editingRecord}
        onDismiss={() => {
          setIsSaveSheetOpen(false);
          setEditingRecord(null);
        }}
        onSaved={(saved) => {
          setRecords((prev) => {
            const exists = prev.some((item) => item.id === saved.id);
            const next = exists
              ? prev.map((item) => (item.id === saved.id ? saved : item))
              : [saved, ...prev];
            return sortVaultRecords(next);
          });
        }}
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
