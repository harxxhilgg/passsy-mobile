import { Host, LoadingIndicator } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Download,
  Info,
  Upload,
} from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SatinListRow } from "@/components/ui/satin-list-row";
import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";
import { filterDuplicateImportRecords, parseImportFile } from "@/lib/import-export";
import { fetchVaultRecords, saveVaultRecord, togglePinVaultRecord } from "@/lib/vault";
import { useSecurityActivityStore } from "@/stores/security-activity-store";
import { useVaultStore } from "@/stores/vault-store";

interface ImportStatus {
  type: "success" | "error";
  title: string;
  description: string;
}

let importInFlight = false;

function tryAcquireImportLock(): boolean {
  if (importInFlight) return false;
  importInFlight = true;
  return true;
}

function releaseImportLock(): void {
  importInFlight = false;
}

export default function ImportExportScreen() {
  const { isDark, seedColor, colors } = useAppColors();
  const records = useVaultStore((state) => state.records);
  const setRecords = useVaultStore((state) => state.setRecords);
  const upsertRecord = useVaultStore((state) => state.upsertRecord);
  const logActivity = useSecurityActivityStore((state) => state.logActivity);

  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<ImportStatus | null>(null);

  const handleImport = async () => {
    if (!tryAcquireImportLock()) return;

    setIsImporting(true);
    setImportStatus(null);

    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["text/csv", "text/comma-separated-values", "application/csv", "application/json"],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (picked.canceled || !picked.assets?.[0]) {
        return;
      }

      const asset = picked.assets[0];
      const content = await new File(asset.uri).text();
      const parsed = parseImportFile(content, asset.name);

      if (parsed.error) {
        setImportStatus({
          type: "error",
          title: "Could not parse file",
          description: parsed.error,
        });
        return;
      }

      if (parsed.records.length === 0) {
        setImportStatus({
          type: "error",
          title: "No valid records found",
          description:
            parsed.skippedCount > 0
              ? `${parsed.skippedCount} row(s) were skipped due to missing site, email/username, or password.`
              : "The selected file did not contain any valid password entries.",
        });
        return;
      }

      let existingRecords = records;
      if (existingRecords.length === 0) {
        try {
          existingRecords = await fetchVaultRecords();
          setRecords(existingRecords);
        } catch {
          existingRecords = useVaultStore.getState().records;
        }
      }

      const { unique, duplicateCount } = filterDuplicateImportRecords(
        parsed.records,
        existingRecords,
      );

      let importedCount = 0;
      let failedCount = 0;

      const BATCH_SIZE = 5;
      for (let i = 0; i < unique.length; i += BATCH_SIZE) {
        const batch = unique.slice(i, i + BATCH_SIZE);
        const results = await Promise.allSettled(
          batch.map(async (item) => {
            let saved = await saveVaultRecord({
              site: item.site,
              email: item.email,
              username: item.username,
              password: item.password,
            });

            if (item.isPinned) {
              try {
                saved = await togglePinVaultRecord(saved.id, true);
              } catch {
                // Keep saved record even if pinning fails
              }
            }

            return saved;
          }),
        );

        for (const result of results) {
          if (result.status === "fulfilled") {
            const saved = result.value;
            upsertRecord(saved);
            logActivity({
              recordId: saved.id,
              site: saved.site,
              action: "added",
              passwordLength: saved.passwordLength,
            });
            importedCount++;
          } else {
            failedCount++;
          }
        }
      }

      const details: string[] = [`Detected ${parsed.format.toUpperCase()} format.`];
      if (duplicateCount > 0) {
        details.push(`${duplicateCount} duplicate(s) skipped.`);
      }
      if (parsed.skippedCount > 0) {
        details.push(`${parsed.skippedCount} invalid row(s) skipped.`);
      }
      if (failedCount > 0) {
        details.push(`${failedCount} record(s) failed to save.`);
      }

      if (importedCount > 0) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      const totalSkipped = parsed.skippedCount + duplicateCount;
      setImportStatus({
        type: failedCount > 0 && importedCount === 0 ? "error" : "success",
        title:
          importedCount > 0
            ? `Imported ${importedCount} password${importedCount === 1 ? "" : "s"}`
            : totalSkipped > 0
              ? "No new passwords imported"
              : "Import failed",
        description: details.join(" "),
      });
    } catch (error) {
      setImportStatus({
        type: "error",
        title: "Import failed",
        description: error instanceof Error ? error.message : "Unable to read the selected file.",
      });
    } finally {
      releaseImportLock();
      setIsImporting(false);
    }
  };

  return (
    <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.group}>
          <SatinListRow
            title={isImporting ? "Importing..." : "Import"}
            subtitle="Auto-detects CSV or JSON file"
            index={0}
            count={2}
            disabled={isImporting}
            onPress={() => void handleImport()}
            icon={<Upload size={20} color={colors.onSurfaceVariant} strokeWidth={2} />}
            trailing={
              isImporting ? (
                <Host
                  style={{ width: 22, height: 22 }}
                  colorScheme={isDark ? "dark" : "light"}
                  seedColor={seedColor}
                >
                  <LoadingIndicator color={colors.primary} modifiers={[size(20, 20)]} />
                </Host>
              ) : (
                <ChevronRight size={18} color={colors.onSurfaceVariant} strokeWidth={2} />
              )
            }
          />

          <SatinListRow
            title="Export"
            subtitle="Export all or selected records"
            index={1}
            count={2}
            onPress={() => router.push("/export")}
            icon={<Download size={20} color={colors.onSurfaceVariant} strokeWidth={2} />}
            trailing={<ChevronRight size={18} color={colors.onSurfaceVariant} strokeWidth={2} />}
          />
        </View>

        {importStatus ? (
          <View
            style={[
              styles.statusCard,
              {
                backgroundColor:
                  importStatus.type === "success" ? colors.primaryContainer : colors.errorContainer,
              },
            ]}
          >
            {importStatus.type === "success" ? (
              <CheckCircle2 size={18} color={colors.onPrimaryContainer} style={{ marginTop: 2 }} />
            ) : (
              <AlertCircle size={18} color={colors.onErrorContainer} style={{ marginTop: 2 }} />
            )}
            <View style={styles.statusText}>
              <Text
                style={{
                  color:
                    importStatus.type === "success"
                      ? colors.onPrimaryContainer
                      : colors.onErrorContainer,
                  fontFamily: SANS_FONT.semiBold,
                  fontSize: 13.5,
                }}
              >
                {importStatus.title}
              </Text>
              <Text
                style={{
                  color:
                    importStatus.type === "success"
                      ? colors.onPrimaryContainer
                      : colors.onErrorContainer,
                  fontFamily: SANS_FONT.regular,
                  fontSize: 12,
                  lineHeight: 17,
                  opacity: 0.9,
                }}
              >
                {importStatus.description}
              </Text>
            </View>
          </View>
        ) : null}

        <View style={styles.note}>
          <Info size={16} color={colors.onSurfaceVariant} />
          <Text
            style={{
              color: colors.onSurfaceVariant,
              fontFamily: SANS_FONT.regular,
              fontSize: 12,
              lineHeight: 18,
            }}
          >
            Exported CSV and JSON files contain your passwords in plaintext. Store them in a secure
            location and delete temporary copies when finished.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    gap: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
  },
  group: {
    gap: 3,
  },
  statusCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statusText: {
    flex: 1,
    gap: 2,
  },
  note: {
    gap: 8,
    paddingHorizontal: 4,
  },
});
