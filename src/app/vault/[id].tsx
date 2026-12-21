import {
  Column,
  Text as ComposeText,
  DropdownMenu,
  DropdownMenuItem,
  Host,
  IconButton,
  LinearProgressIndicator,
  ListItem,
  LoadingIndicator,
  RNHostView,
  Row,
} from "@expo/ui/jetpack-compose";
import { clip, fillMaxWidth, padding, size, width } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  MoreVertical,
  Pencil,
  Pin,
  PinOff,
  Trash2,
} from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, ToastAndroid, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { GradientText } from "@/components/ui/gradient-text";
import { SatinButton } from "@/components/ui/satin-button";
import { SatinIconButton } from "@/components/ui/satin-icon-button";
import { getGroupedItemShape } from "@/components/ui/settings-section";
import { DeleteRecordDialog } from "@/components/vault/delete-record-dialog";
import { OpenWebsiteDialog } from "@/components/vault/open-website-dialog";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import { CLIPBOARD_AUTO_CLEAR_MS, copyToClipboard } from "@/lib/clipboard";
import { DISPLAY_FONT, SANS_FONT } from "@/lib/fonts";
import { calcPasswordStrength, getStrengthColor, getStrengthLabel } from "@/lib/password";
import {
  deleteVaultRecord,
  fetchVaultRecords,
  getCleanDomain,
  togglePinVaultRecord,
} from "@/lib/vault";
import { useAuthStore } from "@/stores/auth-store";
import { useSecurityActivityStore } from "@/stores/security-activity-store";
import { useVaultStore } from "@/stores/vault-store";

type CopyField = "username" | "email" | "password";

function showToast(message: string) {
  ToastAndroid.show(message, ToastAndroid.SHORT);
}

function formatUpdatedDate(iso: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildWebsiteUrl(site: string): string {
  const trimmed = site.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const domain = getCleanDomain(trimmed) || trimmed;
  return `https://${domain}`;
}

export default function CredentialDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isDark, monetActive, seedColor, colors, satin } = useAppColors();

  const user = useAuthStore((state) => state.user);
  const records = useVaultStore((state) => state.records);
  const setRecords = useVaultStore((state) => state.setRecords);
  const upsertRecord = useVaultStore((state) => state.upsertRecord);
  const removeRecord = useVaultStore((state) => state.removeRecord);

  const record = useMemo(() => records.find((item) => item.id === id), [records, id]);

  const [isLoading, setIsLoading] = useState(!record && Boolean(user?.id));
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [copiedField, setCopiedField] = useState<CopyField | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOpenSiteDialogOpen, setIsOpenSiteDialogOpen] = useState(false);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (record || !user?.id) {
      return;
    }

    let cancelled = false;

    fetchVaultRecords(user.id)
      .then((data) => {
        if (!cancelled) {
          setRecords(data);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch vault record:", err);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [record, setRecords, user?.id]);

  const topGlow =
    monetActive && isDark
      ? "rgba(155, 214, 234, 0.12)"
      : isDark
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(12, 12, 16, 0.045)";

  const strengthScore = record?.password ? calcPasswordStrength(record.password) : 0;
  const strengthLabel = getStrengthLabel(strengthScore);
  const strengthColor = getStrengthColor(strengthScore);

  const handleCopy = async (field: CopyField, value?: string) => {
    if (!value) return;

    const isPassword = field === "password";
    await copyToClipboard(value, {
      autoClearMs: isPassword ? CLIPBOARD_AUTO_CLEAR_MS : 0,
    });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedField(field);

    const label = field.charAt(0).toUpperCase() + field.slice(1);
    showToast(isPassword ? "Password copied (auto-clears in 30s)" : `${label} copied to clipboard`);

    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopiedField(null);
    }, 1500);
  };

  const handleTogglePassword = () => {
    if (!record?.password) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsPasswordVisible((prev) => !prev);
  };

  const handleOpenWebsite = async () => {
    if (!record?.site) return;
    const url = buildWebsiteUrl(record.site);
    setIsOpenSiteDialogOpen(false);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      await Linking.openURL(url);
    } catch {
      showToast("Unable to open website");
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <SafeAreaView edges={["top", "bottom"]} style={styles.center}>
          <Host
            style={{ width: 44, height: 44 }}
            colorScheme={isDark ? "dark" : "light"}
            seedColor={seedColor}
          >
            <LoadingIndicator color={colors.primary} modifiers={[size(36, 36)]} />
          </Host>
        </SafeAreaView>
      </View>
    );
  }

  if (!record) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
          <View style={styles.topBar}>
            <SatinIconButton
              size={44}
              borderRadius={999}
              onPress={() => router.back()}
              accessibilityLabel="Go back"
            >
              <ArrowLeft size={20} color={colors.onSurface} strokeWidth={2} />
            </SatinIconButton>
          </View>

          <View style={styles.emptyState}>
            <KeyRound size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
            <Text
              style={{
                color: colors.onSurface,
                fontFamily: SANS_FONT.semiBold,
                fontSize: 17,
                marginTop: 6,
              }}
            >
              Credential not found
            </Text>
            <Text
              style={{
                color: colors.onSurfaceVariant,
                fontFamily: SANS_FONT.regular,
                fontSize: 13.5,
                textAlign: "center",
              }}
            >
              This record may have been deleted or moved.
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const domain = getCleanDomain(record.site);
  const showDomainSubtitle =
    Boolean(domain) && domain.toLowerCase() !== record.site.trim().toLowerCase();
  const username = record.username?.trim() ?? "";
  const email = record.email?.trim() ?? "";
  const hasPassword = Boolean(record.password);
  const maskedPassword = "•".repeat(Math.min(18, Math.max(8, record.passwordLength)));
  const updatedText = formatUpdatedDate(record.updatedAt);

  const visibleRowKeys: ("username" | "email" | "password" | "security")[] = [];
  if (username) visibleRowKeys.push("username");
  if (email) visibleRowKeys.push("email");
  visibleRowKeys.push("password");
  if (hasPassword) visibleRowKeys.push("security");

  const rowIndex = (key: (typeof visibleRowKeys)[number]) => visibleRowKeys.indexOf(key);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        pointerEvents="none"
        colors={[topGlow, "transparent"]}
        style={styles.topGlow}
      />

      <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <SatinIconButton
            size={44}
            borderRadius={999}
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          >
            <ArrowLeft size={20} color={colors.onSurface} strokeWidth={2} />
          </SatinIconButton>

          <Text
            style={{
              color: colors.onBackground,
              fontFamily: SANS_FONT.semiBold,
              fontSize: 16,
            }}
          >
            Credential
          </Text>

          <View style={styles.menuAnchor}>
            <SatinIconButton
              size={44}
              borderRadius={999}
              onPress={() => setIsMenuOpen(true)}
              accessibilityLabel="Credential actions"
            >
              <MoreVertical size={18} color={colors.onSurface} strokeWidth={2} />
            </SatinIconButton>

            {isMenuOpen ? (
              <View pointerEvents="box-none" style={styles.menuHost}>
                <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
                  <DropdownMenu
                    expanded={isMenuOpen}
                    onDismissRequest={() => setIsMenuOpen(false)}
                    color={colors.surfaceContainerHigh}
                    cornerRadius={16}
                  >
                    <DropdownMenu.Trigger>
                      <View style={{ width: 1, height: 1 }} />
                    </DropdownMenu.Trigger>

                    <DropdownMenu.Items>
                      <DropdownMenuItem
                        modifiers={[width(180)]}
                        onClick={() => {
                          setIsMenuOpen(false);
                          void (async () => {
                            const nextPinned = !record.isPinned;
                            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            upsertRecord({ ...record, isPinned: nextPinned });
                            try {
                              const updated = await togglePinVaultRecord(record.id, nextPinned);
                              upsertRecord(updated);
                            } catch (err) {
                              upsertRecord(record);
                              showToast(
                                err instanceof Error ? err.message : "Failed to update pin status",
                              );
                            }
                          })();
                        }}
                      >
                        <DropdownMenuItem.LeadingIcon>
                          <RNHostView matchContents>
                            {record.isPinned ? (
                              <PinOff size={18} color={colors.onSurfaceVariant} />
                            ) : (
                              <Pin size={18} color={colors.onSurfaceVariant} />
                            )}
                          </RNHostView>
                        </DropdownMenuItem.LeadingIcon>
                        <DropdownMenuItem.Text>
                          <ComposeText>{record.isPinned ? "Unpin" : "Pin"}</ComposeText>
                        </DropdownMenuItem.Text>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        modifiers={[width(180)]}
                        onClick={() => {
                          setIsMenuOpen(false);
                          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          router.push({ pathname: "/vault/form", params: { id: record.id } });
                        }}
                      >
                        <DropdownMenuItem.LeadingIcon>
                          <RNHostView matchContents>
                            <Pencil size={18} color={colors.onSurfaceVariant} />
                          </RNHostView>
                        </DropdownMenuItem.LeadingIcon>
                        <DropdownMenuItem.Text>
                          <ComposeText>Edit</ComposeText>
                        </DropdownMenuItem.Text>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        modifiers={[width(180)]}
                        elementColors={{
                          textColor: colors.error,
                          leadingIconColor: colors.error,
                        }}
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        <DropdownMenuItem.LeadingIcon>
                          <RNHostView matchContents>
                            <Trash2 size={18} color={colors.error} />
                          </RNHostView>
                        </DropdownMenuItem.LeadingIcon>
                        <DropdownMenuItem.Text>
                          <ComposeText color={colors.error}>Delete</ComposeText>
                        </DropdownMenuItem.Text>
                      </DropdownMenuItem>
                    </DropdownMenu.Items>
                  </DropdownMenu>
                </Host>
              </View>
            ) : null}
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Identity */}
          <View style={styles.hero}>
            <VaultFavicon site={record.site} size="lg" />

            <View style={styles.heroText}>
              <GradientText
                colors={satin.titleGradient}
                numberOfLines={2}
                style={{
                  fontFamily: DISPLAY_FONT.semiBold,
                  fontSize: 30,
                  lineHeight: 35,
                  letterSpacing: -0.7,
                  textAlign: "center",
                }}
              >
                {record.site}
              </GradientText>

              {showDomainSubtitle ? (
                <Text
                  style={{
                    color: colors.onSurfaceVariant,
                    fontFamily: SANS_FONT.regular,
                    fontSize: 13.5,
                  }}
                >
                  {domain}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Grouped Material 3 Expressive Card */}
          <Host
            matchContents={{ vertical: true }}
            style={{ width: "100%" }}
            colorScheme={isDark ? "dark" : "light"}
            seedColor={seedColor}
          >
            <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 3 }}>
              {username ? (
                <ListItem
                  colors={{ containerColor: colors.surfaceContainer }}
                  modifiers={[
                    fillMaxWidth(),
                    clip(getGroupedItemShape(rowIndex("username"), visibleRowKeys.length)),
                  ]}
                >
                  <ListItem.OverlineContent>
                    <ComposeText
                      modifiers={[padding(0, 4, 0, 0)]}
                      style={{ typography: "labelSmall", letterSpacing: 1.2 }}
                      color={colors.onSurfaceVariant}
                    >
                      USERNAME
                    </ComposeText>
                  </ListItem.OverlineContent>

                  <ListItem.HeadlineContent>
                    <ComposeText
                      modifiers={[padding(0, 2, 0, 4)]}
                      style={{ typography: "bodyLarge" }}
                      maxLines={1}
                      overflow="ellipsis"
                    >
                      {username}
                    </ComposeText>
                  </ListItem.HeadlineContent>

                  <ListItem.TrailingContent>
                    <IconButton
                      onClick={() => void handleCopy("username", username)}
                      modifiers={[size(40, 40)]}
                    >
                      <RNHostView matchContents>
                        {copiedField === "username" ? (
                          <Check size={18} color={colors.primary} />
                        ) : (
                          <Copy size={18} color={colors.onSurfaceVariant} />
                        )}
                      </RNHostView>
                    </IconButton>
                  </ListItem.TrailingContent>
                </ListItem>
              ) : null}

              {email ? (
                <ListItem
                  colors={{ containerColor: colors.surfaceContainer }}
                  modifiers={[
                    fillMaxWidth(),
                    clip(getGroupedItemShape(rowIndex("email"), visibleRowKeys.length)),
                  ]}
                >
                  <ListItem.OverlineContent>
                    <ComposeText
                      modifiers={[padding(0, 4, 0, 0)]}
                      style={{ typography: "labelSmall", letterSpacing: 1.2 }}
                      color={colors.onSurfaceVariant}
                    >
                      EMAIL
                    </ComposeText>
                  </ListItem.OverlineContent>

                  <ListItem.HeadlineContent>
                    <ComposeText
                      modifiers={[padding(0, 2, 0, 4)]}
                      style={{ typography: "bodyLarge" }}
                      maxLines={1}
                      overflow="ellipsis"
                    >
                      {email}
                    </ComposeText>
                  </ListItem.HeadlineContent>

                  <ListItem.TrailingContent>
                    <IconButton
                      onClick={() => void handleCopy("email", email)}
                      modifiers={[size(40, 40)]}
                    >
                      <RNHostView matchContents>
                        {copiedField === "email" ? (
                          <Check size={18} color={colors.primary} />
                        ) : (
                          <Copy size={18} color={colors.onSurfaceVariant} />
                        )}
                      </RNHostView>
                    </IconButton>
                  </ListItem.TrailingContent>
                </ListItem>
              ) : null}

              <ListItem
                colors={{ containerColor: colors.surfaceContainer }}
                modifiers={[
                  fillMaxWidth(),
                  clip(getGroupedItemShape(rowIndex("password"), visibleRowKeys.length)),
                ]}
              >
                <ListItem.OverlineContent>
                  <ComposeText
                    modifiers={[padding(0, 4, 0, 0)]}
                    style={{ typography: "labelSmall", letterSpacing: 1.2 }}
                    color={colors.onSurfaceVariant}
                  >
                    PASSWORD
                  </ComposeText>
                </ListItem.OverlineContent>

                <ListItem.HeadlineContent>
                  <ComposeText
                    modifiers={[padding(0, 2, 0, 4)]}
                    maxLines={1}
                    overflow="ellipsis"
                    color={colors.onSurface}
                    style={{
                      typography: "bodyLarge",
                      fontFamily: isPasswordVisible && hasPassword ? "monospace" : "default",
                      letterSpacing: isPasswordVisible && hasPassword ? 0 : 2,
                    }}
                  >
                    {isPasswordVisible && hasPassword ? record.password : maskedPassword}
                  </ComposeText>
                </ListItem.HeadlineContent>

                {hasPassword ? (
                  <ListItem.TrailingContent>
                    <Row horizontalArrangement={{ spacedBy: 2 }} verticalAlignment="center">
                      <IconButton onClick={handleTogglePassword} modifiers={[size(40, 40)]}>
                        <RNHostView matchContents>
                          {isPasswordVisible ? (
                            <EyeOff size={18} color={colors.onSurfaceVariant} />
                          ) : (
                            <Eye size={18} color={colors.onSurfaceVariant} />
                          )}
                        </RNHostView>
                      </IconButton>

                      <IconButton
                        onClick={() => void handleCopy("password", record.password)}
                        modifiers={[size(40, 40)]}
                      >
                        <RNHostView matchContents>
                          {copiedField === "password" ? (
                            <Check size={18} color={colors.primary} />
                          ) : (
                            <Copy size={18} color={colors.onSurfaceVariant} />
                          )}
                        </RNHostView>
                      </IconButton>
                    </Row>
                  </ListItem.TrailingContent>
                ) : null}
              </ListItem>

              {hasPassword ? (
                <ListItem
                  colors={{ containerColor: colors.surfaceContainer }}
                  modifiers={[
                    fillMaxWidth(),
                    clip(getGroupedItemShape(rowIndex("security"), visibleRowKeys.length)),
                  ]}
                >
                  <ListItem.OverlineContent>
                    <Row
                      modifiers={[fillMaxWidth(), padding(0, 4, 0, 6)]}
                      horizontalArrangement="spaceBetween"
                      verticalAlignment="center"
                    >
                      <ComposeText
                        style={{ typography: "labelSmall", letterSpacing: 1.2 }}
                        color={colors.onSurfaceVariant}
                      >
                        SECURITY LEVEL
                      </ComposeText>
                      <ComposeText
                        style={{ typography: "labelSmall", fontWeight: "bold", letterSpacing: 0.6 }}
                        color={strengthColor}
                      >
                        {strengthLabel.toUpperCase()}
                      </ComposeText>
                    </Row>
                  </ListItem.OverlineContent>

                  <ListItem.HeadlineContent>
                    <LinearProgressIndicator
                      progress={Math.max(0.08, strengthScore / 100)}
                      color={strengthColor}
                      trackColor={colors.surfaceContainerHigh}
                      strokeCap="round"
                      gapSize={0}
                      drawStopIndicator={{ stopSize: 0 }}
                      modifiers={[fillMaxWidth(), padding(0, 4, 0, 6)]}
                    />
                  </ListItem.HeadlineContent>
                </ListItem>
              ) : null}
            </Column>
          </Host>

          {/* Footer: Updated Timestamp + Satin Open Website CTA */}
          <View style={styles.footer}>
            {updatedText ? (
              <Text
                style={{
                  color: colors.onSurfaceVariant,
                  fontFamily: SANS_FONT.regular,
                  fontSize: 12,
                  textAlign: "center",
                }}
              >
                {`Updated ${updatedText}`}
              </Text>
            ) : null}

            <SatinButton
              label="Open website"
              onPress={() => setIsOpenSiteDialogOpen(true)}
              leading={<ArrowUpRight size={18} color={satin.buttonText} strokeWidth={2.2} />}
            />
          </View>
        </ScrollView>

        <DeleteRecordDialog
          visible={isDeleteDialogOpen}
          site={record.site}
          isDeleting={isDeleting}
          onConfirm={() => {
            if (isDeleting) return;
            setIsDeleting(true);
            void (async () => {
              try {
                await deleteVaultRecord(record.id);
                void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                useSecurityActivityStore.getState().logActivity({
                  recordId: record.id,
                  site: record.site,
                  action: "deleted",
                  passwordLength: record.passwordLength,
                });
                removeRecord(record.id);
                setIsDeleteDialogOpen(false);
                showToast("Record deleted");
                router.back();
              } catch (err) {
                showToast(err instanceof Error ? err.message : "Failed to delete record");
              } finally {
                setIsDeleting(false);
              }
            })();
          }}
          onDismiss={() => setIsDeleteDialogOpen(false)}
        />

        <OpenWebsiteDialog
          visible={isOpenSiteDialogOpen}
          url={buildWebsiteUrl(record.site)}
          onConfirm={() => void handleOpenWebsite()}
          onDismiss={() => setIsOpenSiteDialogOpen(false)}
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
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  menuAnchor: {
    position: "relative",
  },
  menuHost: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 1,
    height: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 28,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap: 28,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  hero: {
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  heroText: {
    alignItems: "center",
    gap: 4,
  },
  footer: {
    marginTop: "auto",
    gap: 12,
    paddingTop: 16,
  },
});
