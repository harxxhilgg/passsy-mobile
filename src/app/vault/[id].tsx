import {
  Button,
  Column,
  Text as ComposeText,
  ContainedLoadingIndicator,
  DropdownMenu,
  DropdownMenuItem,
  FilledTonalIconButton,
  Host,
  IconButton,
  LinearProgressIndicator,
  ListItem,
  RNHostView,
  Row,
  Shape,
} from "@expo/ui/jetpack-compose";
import { clip, fillMaxWidth, padding, Shapes, size } from "@expo/ui/jetpack-compose/modifiers";
import { CLIPBOARD_AUTO_CLEAR_MS, copyToClipboard } from "@/lib/clipboard";
import * as Haptics from "expo-haptics";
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
import { Platform, ScrollView, ToastAndroid, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getGroupedItemShape } from "@/components/ui/settings-section";
import { Text } from "@/components/ui/text";
import { DeleteRecordDialog } from "@/components/vault/delete-record-dialog";
import { OpenWebsiteDialog } from "@/components/vault/open-website-dialog";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import { SERIF_FONT } from "@/lib/fonts";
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
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  }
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
  const { isDark, seedColor, colors } = useAppColors();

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
      <SafeAreaView
        edges={["top", "bottom"]}
        style={{ flex: 1, backgroundColor: colors.background }}
        className="items-center justify-center"
      >
        <Host
          style={{ width: 48, height: 48 }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <ContainedLoadingIndicator color={colors.primary} modifiers={[size(40, 40)]} />
        </Host>
      </SafeAreaView>
    );
  }

  if (!record) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        style={{ flex: 1, backgroundColor: colors.background }}
        className="px-6"
      >
        <View className="flex-row items-center pt-2">
          <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
            <FilledTonalIconButton
              onClick={() => router.back()}
              colors={{
                containerColor: colors.surfaceContainer,
                contentColor: colors.onSurface,
              }}
              modifiers={[size(40, 40), clip(Shapes.Circle)]}
            >
              <RNHostView matchContents>
                <ArrowLeft size={20} color={colors.onSurface} />
              </RNHostView>
            </FilledTonalIconButton>
          </Host>
        </View>

        <View className="flex-1 items-center justify-center gap-3">
          <KeyRound size={42} color={colors.onSurfaceVariant} strokeWidth={1.75} />
          <Text style={{ color: colors.onSurface }} className="text-lg font-medium">
            Credential not found
          </Text>
          <Text style={{ color: colors.onSurfaceVariant }} className="text-center text-sm">
            This record may have been deleted or moved.
          </Text>
        </View>
      </SafeAreaView>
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
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Top Bar */}
      <View className="flex-row items-center justify-between px-4 py-2">
        <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
          <FilledTonalIconButton
            onClick={() => router.back()}
            colors={{
              containerColor: colors.surfaceContainer,
              contentColor: colors.onSurface,
            }}
            modifiers={[size(40, 40), clip(Shapes.Circle)]}
          >
            <RNHostView matchContents>
              <ArrowLeft size={20} color={colors.onSurface} />
            </RNHostView>
          </FilledTonalIconButton>
        </Host>

        <Text style={{ color: colors.onBackground }} className="text-lg font-medium">
          Credential
        </Text>

        <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
          <DropdownMenu
            expanded={isMenuOpen}
            onDismissRequest={() => setIsMenuOpen(false)}
            color={colors.surfaceContainerHigh}
            cornerRadius={16}
          >
            <DropdownMenu.Trigger>
              <FilledTonalIconButton
                onClick={() => setIsMenuOpen(true)}
                colors={{
                  containerColor: colors.surfaceContainer,
                  contentColor: colors.onSurface,
                }}
                modifiers={[size(40, 40), clip(Shapes.Circle)]}
              >
                <RNHostView matchContents>
                  <MoreVertical size={18} color={colors.onSurface} />
                </RNHostView>
              </FilledTonalIconButton>
            </DropdownMenu.Trigger>

            <DropdownMenu.Items>
              <DropdownMenuItem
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
                      showToast(err instanceof Error ? err.message : "Failed to update pin status");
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

      <ScrollView
        className="flex-1"
        contentContainerClassName="flex-grow gap-8 px-4 pb-6 pt-6"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Identity */}
        <View className="items-center gap-3.5 px-2 py-3">
          <VaultFavicon site={record.site} size="lg" />

          <View className="items-center gap-1">
            <Text
              style={{
                color: colors.onBackground,
                fontFamily: SERIF_FONT.semiBold,
                includeFontPadding: false,
              }}
              className="text-center text-3xl leading-9"
              numberOfLines={2}
            >
              {record.site}
            </Text>

            {showDomainSubtitle ? (
              <Text style={{ color: colors.onSurfaceVariant }} className="text-sm">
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
          <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 2 }}>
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
                    style={{ typography: "labelSmall" }}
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
                    style={{ typography: "labelSmall" }}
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
                  style={{ typography: "labelSmall" }}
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
                      style={{ typography: "labelSmall" }}
                      color={colors.onSurfaceVariant}
                    >
                      SECURITY LEVEL
                    </ComposeText>
                    <ComposeText
                      style={{ typography: "labelSmall", fontWeight: "bold" }}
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

        {/* Footer: Updated Timestamp + Open Website Action */}
        <View className="mt-auto gap-3 pt-4">
          {updatedText ? (
            <Text style={{ color: colors.onSurfaceVariant }} className="text-center text-xs">
              {`Updated ${updatedText}`}
            </Text>
          ) : null}

          <Host
            matchContents={{ vertical: true }}
            style={{ width: "100%" }}
            colorScheme={isDark ? "dark" : "light"}
            seedColor={seedColor}
          >
            <Button
              modifiers={[fillMaxWidth()]}
              shape={Shape.RoundedCorner({
                cornerRadii: { topStart: 16, topEnd: 16, bottomStart: 16, bottomEnd: 16 },
              })}
              contentPadding={{ top: 15, bottom: 15, start: 20, end: 20 }}
              colors={{
                containerColor: colors.surfaceContainer,
                contentColor: colors.onSurface,
              }}
              onClick={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsOpenSiteDialogOpen(true);
              }}
            >
              <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
                <RNHostView matchContents>
                  <ArrowUpRight size={18} color={colors.onSurface} />
                </RNHostView>
                <ComposeText style={{ typography: "labelLarge" }}>OPEN WEBSITE</ComposeText>
              </Row>
            </Button>
          </Host>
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
  );
}
