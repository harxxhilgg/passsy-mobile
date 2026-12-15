import {
  Checkbox,
  Column,
  Text as ComposeText,
  Host,
  IconButton,
  LazyColumn,
  ListItem,
  ModalBottomSheet,
  RNHostView,
  Row,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  SplitButtonLayout,
  SplitButtonLeadingButton,
  SplitButtonTrailingButton,
  TextButton,
  TextField,
  type TextFieldRef,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  fillMaxSize,
  fillMaxWidth,
  height,
  padding,
  Shapes,
  size,
  weight,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import { Directory, File, Paths } from "expo-file-system";
import * as Haptics from "expo-haptics";
import * as Sharing from "expo-sharing";
import {
  ChevronDown,
  FileJson,
  FileSpreadsheet,
  Info,
  Search,
  Share,
  X,
} from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Platform, ToastAndroid, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getGroupedItemShape } from "@/components/ui/settings-section";
import { Text } from "@/components/ui/text";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import {
  getExportFilename,
  serializeRecordsToCsv,
  serializeRecordsToJson,
} from "@/lib/import-export";
import { fetchVaultRecords } from "@/lib/vault";
import { useVaultStore } from "@/stores/vault-store";

type ExportScope = "all" | "selected";

export default function ExportScreen() {
  const { isDark, seedColor, colors } = useAppColors();
  const { width: screenWidth } = useWindowDimensions();
  const records = useVaultStore((state) => state.records);
  const setRecords = useVaultStore((state) => state.setRecords);

  const [exportScope, setExportScope] = useState<ExportScope>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [filterQuery, setFilterQuery] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [formatSheetVisible, setFormatSheetVisible] = useState(false);

  const searchInputRef = useRef<TextFieldRef>(null);

  useEffect(() => {
    if (records.length === 0) {
      void fetchVaultRecords()
        .then((fetched) => setRecords(fetched))
        .catch(() => { });
    }
  }, [records.length, setRecords]);

  const filteredRecords = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (item) =>
        item.site.toLowerCase().includes(q) ||
        (item.email?.toLowerCase().includes(q) ?? false) ||
        (item.username?.toLowerCase().includes(q) ?? false),
    );
  }, [records, filterQuery]);

  const selectedRecords = useMemo(
    () => records.filter((record) => selectedIds.has(record.id)),
    [records, selectedIds],
  );

  const recordsToExport = exportScope === "all" ? records : selectedRecords;
  const isExportDisabled = recordsToExport.length === 0 || isExporting;
  const exportIconColor = isExportDisabled ? colors.onSurfaceVariant : colors.onPrimary;

  const toggleRecordSelection = (id: string, checked?: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const shouldCheck = checked ?? !next.has(id);
      if (shouldCheck) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const item of filteredRecords) {
        next.add(item.id);
      }
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleClearSearch = () => {
    void searchInputRef.current?.clear();
    setFilterQuery("");
  };

  const handleExport = async (format: "csv" | "json") => {
    if (recordsToExport.length === 0 || isExporting) return;

    setIsExporting(true);
    try {
      const content =
        format === "csv"
          ? serializeRecordsToCsv(recordsToExport)
          : serializeRecordsToJson(recordsToExport);

      const filename = getExportFilename(format);
      const mimeType = format === "csv" ? "text/csv" : "application/json";

      if (Platform.OS === "android") {
        let pickedDir: Directory;
        try {
          pickedDir = await Directory.pickDirectoryAsync();
        } catch {
          return;
        }

        const file = pickedDir.createFile(filename, mimeType);
        file.write(content);

        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        ToastAndroid.show(`Saved ${filename}`, ToastAndroid.LONG);
        return;
      }

      const sharingAvailable = await Sharing.isAvailableAsync();
      if (!sharingAvailable) {
        Alert.alert("Sharing Unavailable", "File sharing is not supported on this device.");
        return;
      }

      const file = new File(Paths.cache, filename);
      file.write(content);

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await Sharing.shareAsync(file.uri, {
        mimeType,
        dialogTitle: `Export ${recordsToExport.length} password${recordsToExport.length === 1 ? "" : "s"}`,
      });
    } catch (error) {
      Alert.alert(
        "Export Failed",
        error instanceof Error ? error.message : "Unable to export passwords.",
      );
    } finally {
      setIsExporting(false);
    }
  };

  const segmentedColors = {
    activeContainerColor: colors.primaryContainer,
    activeContentColor: colors.onPrimaryContainer,
    activeBorderColor: colors.outlineVariant,
    inactiveContainerColor: colors.surfaceContainer,
    inactiveContentColor: colors.onSurfaceVariant,
    inactiveBorderColor: colors.outlineVariant,
  };

  const renderPlaintextNote = () => (
    <View className="gap-2 px-1 pt-2">
      <Info size={16} color={colors.onSurfaceVariant} />
      <Text style={{ color: colors.onSurfaceVariant }} className="text-xs leading-5">
        Exported files contain your passwords in plaintext. Store them securely and delete temporary
        copies when done.
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={{ flex: 1, backgroundColor: colors.background }}
      className="justify-between"
    >
      <View className="flex-1 gap-3 px-4 pt-2">
        <Host
          matchContents={{ vertical: true }}
          style={{ width: "100%" }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
            <SegmentedButton
              selected={exportScope === "all"}
              onClick={() => setExportScope("all")}
              colors={segmentedColors}
            >
              <SegmentedButton.Label>
                <ComposeText>{`All records (${records.length})`}</ComposeText>
              </SegmentedButton.Label>
            </SegmentedButton>

            <SegmentedButton
              selected={exportScope === "selected"}
              onClick={() => setExportScope("selected")}
              colors={segmentedColors}
            >
              <SegmentedButton.Label>
                <ComposeText>{`Select (${selectedRecords.length})`}</ComposeText>
              </SegmentedButton.Label>
            </SegmentedButton>
          </SingleChoiceSegmentedButtonRow>
        </Host>

        {exportScope === "all" ? (
          <View className="gap-4 pt-1">
            <Host
              matchContents={{ vertical: true }}
              style={{ width: "100%" }}
              colorScheme={isDark ? "dark" : "light"}
              seedColor={seedColor}
            >
              <ListItem
                colors={{ containerColor: colors.surfaceContainer }}
                modifiers={[fillMaxWidth(), clip(getGroupedItemShape(0, 1))]}
              >
                <ListItem.HeadlineContent>
                  <ComposeText>
                    {records.length === 0
                      ? "No saved passwords to export"
                      : "Ready to export entire vault"}
                  </ComposeText>
                </ListItem.HeadlineContent>
                <ListItem.SupportingContent>
                  <ComposeText>
                    {records.length === 0
                      ? "Add or import passwords first."
                      : `All ${records.length} saved record${records.length === 1 ? "" : "s"} will be included.`}
                  </ComposeText>
                </ListItem.SupportingContent>
              </ListItem>
            </Host>

            {renderPlaintextNote()}
          </View>
        ) : (
          <View className="flex-1 gap-2">
            <Host
              matchContents={{ vertical: true }}
              style={{ width: "100%" }}
              colorScheme={isDark ? "dark" : "light"}
              seedColor={seedColor}
            >
              <TextField
                ref={searchInputRef}
                singleLine
                modifiers={[fillMaxWidth(), clip(Shapes.Circle)]}
                colors={{
                  focusedContainerColor: colors.surfaceContainer,
                  unfocusedContainerColor: colors.surfaceContainer,
                  focusedIndicatorColor: "transparent",
                  unfocusedIndicatorColor: "transparent",
                  focusedTextColor: colors.onSurface,
                  unfocusedTextColor: colors.onSurface,
                  focusedPlaceholderColor: colors.onSurfaceVariant,
                  unfocusedPlaceholderColor: colors.onSurfaceVariant,
                  cursorColor: colors.primary,
                }}
                onValueChange={setFilterQuery}
              >
                <TextField.LeadingIcon>
                  <RNHostView matchContents>
                    <Search size={18} color={colors.onSurfaceVariant} />
                  </RNHostView>
                </TextField.LeadingIcon>

                <TextField.Placeholder>
                  <ComposeText>Filter by site, email, or username...</ComposeText>
                </TextField.Placeholder>

                {filterQuery.length > 0 ? (
                  <TextField.TrailingIcon>
                    <IconButton onClick={handleClearSearch} modifiers={[size(36, 36)]}>
                      <RNHostView matchContents>
                        <X size={18} color={colors.onSurfaceVariant} />
                      </RNHostView>
                    </IconButton>
                  </TextField.TrailingIcon>
                ) : null}
              </TextField>
            </Host>

            <Host
              matchContents={{ vertical: true }}
              style={{ width: "100%" }}
              colorScheme={isDark ? "dark" : "light"}
              seedColor={seedColor}
            >
              <Row
                modifiers={[fillMaxWidth(), padding(4, 0, 0, 0)]}
                horizontalArrangement="spaceBetween"
                verticalAlignment="center"
              >
                <ComposeText color={colors.onSurfaceVariant} style={{ typography: "bodySmall" }}>
                  {`${selectedRecords.length} of ${records.length} selected`}
                </ComposeText>

                <Row horizontalArrangement={{ spacedBy: 4 }} verticalAlignment="center">
                  <TextButton
                    enabled={filteredRecords.length > 0}
                    contentPadding={{ top: 4, bottom: 4, start: 10, end: 10 }}
                    colors={{
                      contentColor: colors.primary,
                      disabledContentColor: colors.onSurfaceVariant,
                    }}
                    onClick={handleSelectAllVisible}
                  >
                    <ComposeText style={{ typography: "labelLarge" }}>Select all</ComposeText>
                  </TextButton>

                  <TextButton
                    enabled={selectedIds.size > 0}
                    contentPadding={{ top: 4, bottom: 4, start: 10, end: 10 }}
                    colors={{
                      contentColor: colors.error,
                      disabledContentColor: colors.onSurfaceVariant,
                    }}
                    onClick={handleClearSelection}
                  >
                    <ComposeText style={{ typography: "labelLarge" }}>Clear</ComposeText>
                  </TextButton>
                </Row>
              </Row>
            </Host>

            <View className="flex-1">
              {filteredRecords.length === 0 ? (
                <View className="gap-4">
                  <View className="items-center justify-center py-10">
                    <Text style={{ color: colors.onSurfaceVariant }} className="text-sm">
                      {records.length === 0 ? "No saved records" : "No matching records"}
                    </Text>
                  </View>
                  {renderPlaintextNote()}
                </View>
              ) : (
                <Host
                  style={{ flex: 1 }}
                  colorScheme={isDark ? "dark" : "light"}
                  seedColor={seedColor}
                >
                  <LazyColumn
                    modifiers={[fillMaxSize()]}
                    contentPadding={{ bottom: 16 }}
                    verticalArrangement={{ spacedBy: 2 }}
                  >
                    {filteredRecords.map((record, index) => {
                      const isChecked = selectedIds.has(record.id);
                      const subtitle = [record.email, record.username].filter(Boolean).join(" · ");

                      return (
                        <Row
                          key={record.id}
                          modifiers={[
                            fillMaxWidth(),
                            clip(getGroupedItemShape(index, filteredRecords.length)),
                            background(colors.surfaceContainer),
                            clickable(() => toggleRecordSelection(record.id)),
                            padding(8, 10, 14, 10),
                          ]}
                          horizontalArrangement={{ spacedBy: 10 }}
                          verticalAlignment="center"
                        >
                          <Checkbox
                            value={isChecked}
                            onCheckedChange={(checked) => toggleRecordSelection(record.id, checked)}
                            colors={{
                              checkedColor: colors.primary,
                              checkmarkColor: colors.onPrimary,
                              uncheckedColor: colors.onSurfaceVariant,
                            }}
                          />

                          <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                            <ComposeText
                              color={colors.onSurface}
                              maxLines={1}
                              overflow="ellipsis"
                              style={{ typography: "bodyLarge", fontWeight: "500" }}
                            >
                              {record.site}
                            </ComposeText>

                            {subtitle ? (
                              <ComposeText
                                color={colors.onSurfaceVariant}
                                maxLines={1}
                                overflow="ellipsis"
                                style={{ typography: "bodySmall" }}
                              >
                                {subtitle}
                              </ComposeText>
                            ) : null}
                          </Column>

                          <RNHostView matchContents>
                            <VaultFavicon site={record.site} size="md" />
                          </RNHostView>
                        </Row>
                      );
                    })}

                    <Column
                      modifiers={[fillMaxWidth(), padding(4, 12, 4, 0)]}
                      verticalArrangement={{ spacedBy: 6 }}
                    >
                      <RNHostView matchContents>
                        <Info size={16} color={colors.onSurfaceVariant} />
                      </RNHostView>
                      <ComposeText
                        color={colors.onSurfaceVariant}
                        style={{ typography: "bodySmall" }}
                      >
                        Exported files contain your passwords in plaintext. Store them securely and
                        delete temporary copies when done.
                      </ComposeText>
                    </Column>
                  </LazyColumn>
                </Host>
              )}
            </View>
          </View>
        )}
      </View>

      <View
        style={{
          borderTopColor: colors.outlineVariant,
          borderTopWidth: 1,
          backgroundColor: colors.background,
        }}
        className="px-4 py-3"
      >
        <Host
          matchContents={{ vertical: true }}
          style={{ width: "100%" }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <SplitButtonLayout modifiers={[fillMaxWidth()]}>
            <SplitButtonLayout.LeadingButton>
              <SplitButtonLeadingButton
                enabled={!isExportDisabled}
                modifiers={[width(Math.max(200, screenWidth - 84)), height(30)]}
                colors={{
                  containerColor: colors.primary,
                  contentColor: colors.onPrimary,
                  disabledContentColor: colors.onSurfaceVariant,
                }}
                onClick={() => void handleExport("json")}
              >
                <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
                  <RNHostView matchContents>
                    <Share size={17} color={exportIconColor} />
                  </RNHostView>
                  <ComposeText style={{ typography: "labelLarge" }}>
                    {isExporting ? "EXPORTING..." : "EXPORT"}
                  </ComposeText>
                </Row>
              </SplitButtonLeadingButton>
            </SplitButtonLayout.LeadingButton>

            <SplitButtonLayout.TrailingButton>
              <SplitButtonTrailingButton
                checked={formatSheetVisible}
                enabled={!isExportDisabled}
                modifiers={[height(50)]}
                colors={{
                  containerColor: colors.primary,
                  contentColor: colors.onPrimary,
                  disabledContentColor: colors.onSurfaceVariant,
                }}
                onCheckedChange={(checked) => setFormatSheetVisible(checked)}
              >
                <RNHostView matchContents>
                  <ChevronDown size={18} color={exportIconColor} />
                </RNHostView>
              </SplitButtonTrailingButton>
            </SplitButtonLayout.TrailingButton>
          </SplitButtonLayout>
        </Host>
      </View>

      {formatSheetVisible ? (
        <View pointerEvents="box-none" style={{ position: "absolute", width: 0, height: 0 }}>
          <Host colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
            <ModalBottomSheet
              onDismissRequest={() => setFormatSheetVisible(false)}
              containerColor={colors.surfaceContainer}
              contentColor={colors.onSurface}
            >
              <Column
                modifiers={[fillMaxWidth(), padding(16, 4, 16, 24)]}
                verticalArrangement={{ spacedBy: 12 }}
              >
                <ComposeText
                  color={colors.onSurface}
                  style={{ typography: "titleMedium", fontWeight: "bold" }}
                >
                  Choose export format
                </ComposeText>

                <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 2 }}>
                  <ListItem
                    colors={{ containerColor: colors.surfaceContainerHigh }}
                    modifiers={[
                      fillMaxWidth(),
                      clip(getGroupedItemShape(0, 2)),
                      clickable(() => {
                        setFormatSheetVisible(false);
                        void handleExport("json");
                      }),
                    ]}
                  >
                    <ListItem.LeadingContent>
                      <RNHostView matchContents>
                        <FileJson size={20} color={colors.primary} />
                      </RNHostView>
                    </ListItem.LeadingContent>

                    <ListItem.HeadlineContent>
                      <ComposeText>JSON</ComposeText>
                    </ListItem.HeadlineContent>

                    <ListItem.SupportingContent>
                      <ComposeText>Portable structured format</ComposeText>
                    </ListItem.SupportingContent>
                  </ListItem>

                  <ListItem
                    colors={{ containerColor: colors.surfaceContainerHigh }}
                    modifiers={[
                      fillMaxWidth(),
                      clip(getGroupedItemShape(1, 2)),
                      clickable(() => {
                        setFormatSheetVisible(false);
                        void handleExport("csv");
                      }),
                    ]}
                  >
                    <ListItem.LeadingContent>
                      <RNHostView matchContents>
                        <FileSpreadsheet size={20} color={colors.onSurfaceVariant} />
                      </RNHostView>
                    </ListItem.LeadingContent>

                    <ListItem.HeadlineContent>
                      <ComposeText>CSV</ComposeText>
                    </ListItem.HeadlineContent>

                    <ListItem.SupportingContent>
                      <ComposeText>Spreadsheet-compatible format</ComposeText>
                    </ListItem.SupportingContent>
                  </ListItem>
                </Column>
              </Column>
            </ModalBottomSheet>
          </Host>
        </View>
      ) : null}
    </SafeAreaView>
  );
}
