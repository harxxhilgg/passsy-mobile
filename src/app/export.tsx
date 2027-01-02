import {
  Checkbox,
  Column,
  Text as ComposeText,
  Host,
  LazyColumn,
  ListItem,
  LoadingIndicator,
  ModalBottomSheet,
  RNHostView,
  Row,
  TextButton,
} from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  clip,
  fillMaxSize,
  fillMaxWidth,
  padding,
  size,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import { Directory } from "expo-file-system";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronDown,
  ChevronRight,
  FileJson,
  FileSpreadsheet,
  FileText,
  Info,
  Search,
  Share,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, ToastAndroid, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { NativeDockedSearchBar } from "../../modules/satin-ui";
import { EmptyStateCard } from "@/components/ui/empty-state-card";
import { SatinSegmentedTabs } from "@/components/ui/satin-segmented-tabs";
import { getGroupedItemShape } from "@/components/ui/settings-section";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";
import {
  getExportFilename,
  serializeRecordsToCsv,
  serializeRecordsToJson,
} from "@/lib/import-export";
import { useAuthStore } from "@/stores/auth-store";
import { useVaultStore } from "@/stores/vault-store";

type ExportScope = "all" | "selected";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ExportScreen() {
  const { isDark, monetActive, seedColor, colors, satin } = useAppColors();
  const userId = useAuthStore((state) => state.user?.id);
  const records = useVaultStore((state) => state.records);
  const loadRecords = useVaultStore((state) => state.loadRecords);

  const [exportScope, setExportScope] = useState<ExportScope>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [filterQuery, setFilterQuery] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [formatSheetVisible, setFormatSheetVisible] = useState(false);

  const mainScale = useSharedValue(1);
  const dropScale = useSharedValue(1);

  const mainAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: mainScale.value }],
  }));
  const dropAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dropScale.value }],
  }));

  useEffect(() => {
    if (userId) {
      void loadRecords({ userId }).catch(() => {});
    }
  }, [loadRecords, userId]);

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

  const notifyEmptySelection = () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    ToastAndroid.show(
      exportScope === "selected"
        ? "Select at least one record to export"
        : "No records available to export",
      ToastAndroid.SHORT,
    );
  };

  const handleExport = async (format: "csv" | "json") => {
    if (recordsToExport.length === 0) {
      notifyEmptySelection();
      return;
    }
    if (isExporting) return;

    setIsExporting(true);
    try {
      const content =
        format === "csv"
          ? serializeRecordsToCsv(recordsToExport)
          : serializeRecordsToJson(recordsToExport);

      const filename = getExportFilename(format);
      const mimeType = format === "csv" ? "text/csv" : "application/json";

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
    } catch (error) {
      Alert.alert(
        "Export Failed",
        error instanceof Error ? error.message : "Unable to export passwords.",
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleOpenFormatSheet = () => {
    if (recordsToExport.length === 0) {
      notifyEmptySelection();
      return;
    }
    if (isExporting) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFormatSheetVisible(true);
  };

  const renderPlaintextNote = () => (
    <View style={styles.noteWrap}>
      <Info size={16} color={colors.onSurfaceVariant} />
      <Text
        style={{
          color: colors.onSurfaceVariant,
          fontFamily: SANS_FONT.regular,
          fontSize: 12,
          lineHeight: 18,
        }}
      >
        Exported files contain your passwords in plaintext. Store them securely and delete temporary
        copies when done.
      </Text>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <View style={styles.body}>
          <SatinSegmentedTabs<ExportScope>
            value={exportScope}
            onChange={setExportScope}
            options={[
              { value: "all", label: `All records (${records.length})` },
              { value: "selected", label: `Select (${selectedRecords.length})` },
            ]}
          />

          {exportScope === "all" ? (
            <View style={styles.allScopeWrap}>
              {records.length === 0 ? (
                <EmptyStateCard
                  icon={<FileText size={21} color={colors.onSurfaceVariant} strokeWidth={1.75} />}
                  title="Nothing to export"
                  description="Add or import passwords before exporting."
                />
              ) : (
                <View
                  style={[
                    styles.summaryCard,
                    {
                      backgroundColor: colors.surfaceContainer,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: colors.onSurface,
                      fontFamily: SANS_FONT.medium,
                      fontSize: 15,
                    }}
                  >
                    Ready to export entire vault
                  </Text>
                  <Text
                    style={{
                      color: colors.onSurfaceVariant,
                      fontFamily: SANS_FONT.regular,
                      fontSize: 13,
                    }}
                  >
                    {`All ${records.length} saved record${records.length === 1 ? "" : "s"} will be included.`}
                  </Text>
                </View>
              )}

              {renderPlaintextNote()}
            </View>
          ) : (
            <View style={styles.selectScopeWrap}>
              <NativeDockedSearchBar
                placeholder="Filter by site, email, or username..."
                isDark={isDark}
                useDynamic={monetActive}
                style={{ width: "100%", height: 56 }}
                onQueryChange={(event) => setFilterQuery(event.nativeEvent.query)}
              />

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

              <View style={styles.listFlex}>
                {filteredRecords.length === 0 ? (
                  <View style={styles.emptyWrap}>
                    {records.length === 0 ? (
                      <EmptyStateCard
                        icon={
                          <FileText size={21} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                        }
                        title="No records to select"
                        description="Add or import passwords to make them available here."
                        style={{ marginTop: 14 }}
                      />
                    ) : (
                      <EmptyStateCard
                        icon={
                          <Search size={21} color={colors.onSurfaceVariant} strokeWidth={1.75} />
                        }
                        title="No matching records"
                        description="Try a different site, email, or username."
                        style={{ marginTop: 14 }}
                      />
                    )}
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
                      verticalArrangement={{ spacedBy: 3 }}
                    >
                      {filteredRecords.map((record, index) => {
                        const isChecked = selectedIds.has(record.id);
                        const subtitle = [record.email, record.username]
                          .filter(Boolean)
                          .join(" · ");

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
                              onCheckedChange={(checked) =>
                                toggleRecordSelection(record.id, checked)
                              }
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
                          Exported files contain your passwords in plaintext. Store them securely
                          and delete temporary copies when done.
                        </ComposeText>
                      </Column>
                    </LazyColumn>
                  </Host>
                )}
              </View>
            </View>
          )}
        </View>

        {/* Joined metallic silver split pill button (exact Stitch Image 2) */}
        <View
          style={[
            styles.footer,
            {
              borderTopColor: satin.hairline,
              backgroundColor: colors.background,
            },
          ]}
        >
          <View style={[styles.splitRow, { opacity: isExportDisabled ? 0.55 : 1 }]}>
            <AnimatedPressable
              onPress={() => void handleExport("json")}
              onPressIn={() =>
                mainScale.set(withTiming(0.98, { duration: 90, easing: Easing.out(Easing.cubic) }))
              }
              onPressOut={() =>
                mainScale.set(withTiming(1, { duration: 140, easing: Easing.out(Easing.cubic) }))
              }
              accessibilityRole="button"
              accessibilityLabel="Export passwords"
              style={[styles.splitLeftOuter, mainAnimStyle]}
            >
              <LinearGradient
                colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={[styles.splitLeftGradient, { borderColor: satin.buttonRim }]}
              >
                {isExporting ? (
                  <Host
                    style={{ width: 22, height: 22 }}
                    colorScheme={isDark ? "dark" : "light"}
                    seedColor={seedColor}
                  >
                    <LoadingIndicator color={satin.buttonText} modifiers={[size(20, 20)]} />
                  </Host>
                ) : (
                  <>
                    <Share size={17} color={satin.buttonText} strokeWidth={2.2} />
                    <Text
                      style={{
                        color: satin.buttonText,
                        fontFamily: SANS_FONT.semiBold,
                        fontSize: 14,
                        letterSpacing: 1.1,
                      }}
                    >
                      EXPORT
                    </Text>
                  </>
                )}
              </LinearGradient>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={handleOpenFormatSheet}
              onPressIn={() =>
                dropScale.set(withTiming(0.94, { duration: 90, easing: Easing.out(Easing.cubic) }))
              }
              onPressOut={() =>
                dropScale.set(withTiming(1, { duration: 140, easing: Easing.out(Easing.cubic) }))
              }
              accessibilityRole="button"
              accessibilityLabel="Choose export format"
              style={[styles.splitRightOuter, dropAnimStyle]}
            >
              <LinearGradient
                colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={[styles.splitRightGradient, { borderColor: satin.buttonRim }]}
              >
                <ChevronDown size={20} color={satin.buttonText} strokeWidth={2.2} />
              </LinearGradient>
            </AnimatedPressable>
          </View>
        </View>

        {/* Choose Export Format Bottom Sheet (native Jetpack Compose ModalBottomSheet) */}
        {formatSheetVisible ? (
          <View pointerEvents="box-none" style={styles.sheetHost}>
            <Host colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
              <ModalBottomSheet
                onDismissRequest={() => setFormatSheetVisible(false)}
                containerColor={colors.surfaceContainer}
                contentColor={colors.onSurface}
              >
                <Column
                  modifiers={[fillMaxWidth(), padding(16, 4, 16, 28)]}
                  verticalArrangement={{ spacedBy: 14 }}
                >
                  <ComposeText
                    color={colors.onSurface}
                    style={{ typography: "titleLarge", fontWeight: "bold" }}
                    modifiers={[padding(4, 0, 4, 0)]}
                  >
                    Choose export format
                  </ComposeText>

                  <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 3 }}>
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
                          <LinearGradient
                            colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
                            start={{ x: 0.5, y: 0 }}
                            end={{ x: 0.5, y: 1 }}
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: 21,
                              borderWidth: 1,
                              borderColor: satin.buttonRim,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <FileJson size={20} color={satin.buttonText} strokeWidth={2} />
                          </LinearGradient>
                        </RNHostView>
                      </ListItem.LeadingContent>

                      <ListItem.HeadlineContent>
                        <ComposeText>JSON</ComposeText>
                      </ListItem.HeadlineContent>

                      <ListItem.SupportingContent>
                        <ComposeText>Portable structured format</ComposeText>
                      </ListItem.SupportingContent>

                      <ListItem.TrailingContent>
                        <RNHostView matchContents>
                          <ChevronRight size={18} color={colors.onSurfaceVariant} strokeWidth={2} />
                        </RNHostView>
                      </ListItem.TrailingContent>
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
                          <View
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: 21,
                              backgroundColor: colors.background,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <FileSpreadsheet
                              size={20}
                              color={colors.onSurfaceVariant}
                              strokeWidth={2}
                            />
                          </View>
                        </RNHostView>
                      </ListItem.LeadingContent>

                      <ListItem.HeadlineContent>
                        <ComposeText>CSV</ComposeText>
                      </ListItem.HeadlineContent>

                      <ListItem.SupportingContent>
                        <ComposeText>Spreadsheet-compatible format</ComposeText>
                      </ListItem.SupportingContent>

                      <ListItem.TrailingContent>
                        <RNHostView matchContents>
                          <ChevronRight size={18} color={colors.onSurfaceVariant} strokeWidth={2} />
                        </RNHostView>
                      </ListItem.TrailingContent>
                    </ListItem>
                  </Column>
                </Column>
              </ModalBottomSheet>
            </Host>
          </View>
        ) : null}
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
    height: 200,
  },
  safeArea: {
    flex: 1,
    justifyContent: "space-between",
  },
  body: {
    flex: 1,
    gap: 14,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  allScopeWrap: {
    gap: 16,
    paddingTop: 4,
  },
  summaryCard: {
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 4,
  },
  selectScopeWrap: {
    flex: 1,
    gap: 10,
  },
  listFlex: {
    flex: 1,
  },
  emptyWrap: {
    gap: 16,
  },
  noteWrap: {
    gap: 8,
    paddingHorizontal: 4,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  splitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 52,
  },
  splitLeftOuter: {
    flex: 1,
    height: 52,
    borderTopLeftRadius: 999,
    borderBottomLeftRadius: 999,
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
    overflow: "hidden",
  },
  splitLeftGradient: {
    flex: 1,
    borderTopLeftRadius: 999,
    borderBottomLeftRadius: 999,
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  splitRightOuter: {
    width: 56,
    height: 52,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
    overflow: "hidden",
  },
  splitRightGradient: {
    flex: 1,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetHost: {
    position: "absolute",
    width: 0,
    height: 0,
  },
});
