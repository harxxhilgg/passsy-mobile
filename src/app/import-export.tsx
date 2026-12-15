import {
  Column,
  Text as ComposeText,
  Host,
  ListItem,
  LoadingIndicator,
  RNHostView,
} from "@expo/ui/jetpack-compose";
import { clickable, clip, fillMaxWidth, size } from "@expo/ui/jetpack-compose/modifiers";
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
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getGroupedItemShape } from "@/components/ui/settings-section";
import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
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
        type: ["text/csv", "text/comma-separated-values", "application/json", "text/plain", "*/*"],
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
      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-4 pt-2 pb-8">
        <Host
          matchContents={{ vertical: true }}
          style={{ width: "100%" }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 2 }}>
            <ListItem
              colors={{ containerColor: colors.surfaceContainer }}
              modifiers={[
                fillMaxWidth(),
                clip(getGroupedItemShape(0, 2)),
                clickable(() => void handleImport()),
              ]}
            >
              <ListItem.LeadingContent>
                <RNHostView matchContents>
                  <Upload size={20} color={colors.onSurfaceVariant} />
                </RNHostView>
              </ListItem.LeadingContent>

              <ListItem.HeadlineContent>
                <ComposeText>{isImporting ? "Importing..." : "Import"}</ComposeText>
              </ListItem.HeadlineContent>

              <ListItem.SupportingContent>
                <ComposeText>Auto-detects CSV or JSON file</ComposeText>
              </ListItem.SupportingContent>

              <ListItem.TrailingContent>
                {isImporting ? (
                  <LoadingIndicator color={colors.primary} modifiers={[size(20, 20)]} />
                ) : (
                  <RNHostView matchContents>
                    <ChevronRight size={20} color={colors.onSurfaceVariant} />
                  </RNHostView>
                )}
              </ListItem.TrailingContent>
            </ListItem>

            <ListItem
              colors={{ containerColor: colors.surfaceContainer }}
              modifiers={[
                fillMaxWidth(),
                clip(getGroupedItemShape(1, 2)),
                clickable(() => router.push("/export")),
              ]}
            >
              <ListItem.LeadingContent>
                <RNHostView matchContents>
                  <Download size={20} color={colors.onSurfaceVariant} />
                </RNHostView>
              </ListItem.LeadingContent>

              <ListItem.HeadlineContent>
                <ComposeText>Export</ComposeText>
              </ListItem.HeadlineContent>

              <ListItem.SupportingContent>
                <ComposeText>Export all or selected records</ComposeText>
              </ListItem.SupportingContent>

              <ListItem.TrailingContent>
                <RNHostView matchContents>
                  <ChevronRight size={20} color={colors.onSurfaceVariant} />
                </RNHostView>
              </ListItem.TrailingContent>
            </ListItem>
          </Column>
        </Host>

        {importStatus ? (
          <View
            style={{
              backgroundColor:
                importStatus.type === "success" ? colors.primaryContainer : colors.errorContainer,
            }}
            className="flex-row items-start gap-3 rounded-2xl px-4 py-3.5"
          >
            {importStatus.type === "success" ? (
              <CheckCircle2 size={18} color={colors.onPrimaryContainer} style={{ marginTop: 2 }} />
            ) : (
              <AlertCircle size={18} color={colors.onErrorContainer} style={{ marginTop: 2 }} />
            )}
            <View className="flex-1 gap-0.5">
              <Text
                style={{
                  color:
                    importStatus.type === "success"
                      ? colors.onPrimaryContainer
                      : colors.onErrorContainer,
                }}
                className="text-sm font-semibold"
              >
                {importStatus.title}
              </Text>
              <Text
                style={{
                  color:
                    importStatus.type === "success"
                      ? colors.onPrimaryContainer
                      : colors.onErrorContainer,
                }}
                className="text-xs leading-4 opacity-90"
              >
                {importStatus.description}
              </Text>
            </View>
          </View>
        ) : null}

        <View className="gap-2 px-1">
          <Info size={16} color={colors.onSurfaceVariant} />
          <Text style={{ color: colors.onSurfaceVariant }} className="text-xs leading-5">
            Exported CSV and JSON files contain your passwords in plaintext. Store them in a secure
            location and delete temporary copies when finished.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
