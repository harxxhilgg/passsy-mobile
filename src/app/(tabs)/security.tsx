import {
  Column,
  Text as ComposeText,
  Host,
  LazyColumn,
  ListItem,
  LoadingIndicator,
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
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ChevronRight, ShieldCheck } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { SecurityScoreRing } from "@/components/security/security-score-ring";
import { getGroupedItemShape } from "@/components/ui/settings-section";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";
import { calcPasswordStrength, getStrengthLabel } from "@/lib/password";
import { calculateVaultSecurityScore } from "@/lib/security";
import { fetchVaultRecords, type VaultRecord } from "@/lib/vault";
import { useAppLockStore } from "@/stores/app-lock-store";
import { useAuthStore } from "@/stores/auth-store";
import { useVaultStore } from "@/stores/vault-store";

interface AttentionRecord {
  record: VaultRecord;
  score: number;
  label: string;
}

function formatSyncError(err: unknown, fallback = "Unable to sync vault."): string {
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
  return raw || fallback;
}

export default function SecurityScreen() {
  const { isDark, monetActive, seedColor, colors, satin } = useAppColors();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;

  const records = useVaultStore((state) => state.records);
  const setRecords = useVaultStore((state) => state.setRecords);
  const appLockEnabled = useAppLockStore((state) => state.appLockEnabled);

  const [isLoading, setIsLoading] = useState(Boolean(userId) && records.length === 0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refreshRef = useRef<() => void>(() => {});

  const handleRefresh = useCallback(async () => {
    if (!userId) return;
    setIsRefreshing(true);
    try {
      const fetched = await fetchVaultRecords(userId);
      setRecords(fetched);
    } catch (err) {
      Toast.show({
        type: "offlineError",
        position: "top",
        text1: formatSyncError(err),
        text2: useVaultStore.getState().records.length > 0 ? "Showing cached records." : undefined,
        visibilityTime: 6000,
        props: { onRetry: () => refreshRef.current() },
      });
      console.error("Failed to refresh security view:", err);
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
        if (!cancelled) {
          Toast.show({
            type: "offlineError",
            position: "top",
            text1: formatSyncError(err),
            text2:
              useVaultStore.getState().records.length > 0 ? "Showing cached records." : undefined,
            visibilityTime: 6000,
            props: { onRetry: () => refreshRef.current() },
          });
        }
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

  const securityScore = useMemo(() => calculateVaultSecurityScore(records), [records]);

  const attentionRecords = useMemo<AttentionRecord[]>(() => {
    const items: AttentionRecord[] = [];
    for (const record of records) {
      const score = record.password
        ? calcPasswordStrength(record.password)
        : Math.min(100, Math.round((record.passwordLength / 16) * 85) + 15);
      // Only surface records that are below "Strong" (< 75)
      if (score < 75) {
        items.push({ record, score, label: getStrengthLabel(score) });
      }
    }
    return items.sort((a, b) => a.score - b.score);
  }, [records]);

  const getStrengthBadgeStyle = (score: number) => {
    if (score < 30) {
      return {
        bg: isDark ? "rgba(242, 184, 181, 0.15)" : "rgba(179, 38, 30, 0.10)",
        fg: isDark ? "#F2B8B5" : "#B3261E",
      };
    }
    if (score < 55) {
      return {
        bg: isDark ? "rgba(251, 146, 60, 0.16)" : "rgba(234, 88, 12, 0.12)",
        fg: isDark ? "#FDBA74" : "#C2410C",
      };
    }
    return {
      bg: isDark ? "rgba(250, 204, 21, 0.14)" : "rgba(202, 138, 4, 0.12)",
      fg: isDark ? "#FDE047" : "#A16207",
    };
  };

  const showLoading = isLoading && records.length === 0 && Boolean(userId);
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
          {showLoading ? (
            <View style={styles.centerState}>
              <Host
                style={{ width: 44, height: 44 }}
                colorScheme={isDark ? "dark" : "light"}
                seedColor={seedColor}
              >
                <LoadingIndicator color={colors.primary} modifiers={[size(36, 36)]} />
              </Host>
            </View>
          ) : (
            <View style={styles.flex}>
              <View style={styles.staticHeader}>
                <SecurityScoreRing score={securityScore} securedCount={records.length} />

                {/* Native Jetpack Compose ListItem with ripple + metallic medallion */}
                <Host
                  matchContents={{ vertical: true }}
                  style={{ width: "100%" }}
                  colorScheme={isDark ? "dark" : "light"}
                  seedColor={seedColor}
                >
                  <ListItem
                    colors={{ containerColor: colors.surfaceContainer }}
                    modifiers={[
                      fillMaxWidth(),
                      clip(Shapes.Circle),
                      clickable(() => {
                        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        router.push("/account");
                      }),
                    ]}
                  >
                    <ListItem.LeadingContent>
                      <RNHostView matchContents>
                        <LinearGradient
                          colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
                          start={{ x: 0.5, y: 0 }}
                          end={{ x: 0.5, y: 1 }}
                          style={[styles.medallion, { borderColor: satin.buttonRim }]}
                        >
                          <ShieldCheck size={20} color={satin.buttonText} strokeWidth={2} />
                        </LinearGradient>
                      </RNHostView>
                    </ListItem.LeadingContent>

                    <ListItem.HeadlineContent>
                      <ComposeText style={{ typography: "titleMedium" }}>
                        App Lock Protection
                      </ComposeText>
                    </ListItem.HeadlineContent>

                    <ListItem.SupportingContent>
                      <ComposeText
                        color={colors.onSurfaceVariant}
                        style={{ typography: "bodySmall" }}
                      >
                        {appLockEnabled
                          ? "Biometric screen lock enabled"
                          : "Tap to enable biometric screen lock"}
                      </ComposeText>
                    </ListItem.SupportingContent>

                    <ListItem.TrailingContent>
                      <RNHostView matchContents>
                        <ChevronRight size={18} color={colors.onSurfaceVariant} strokeWidth={2} />
                      </RNHostView>
                    </ListItem.TrailingContent>
                  </ListItem>
                </Host>

                {attentionRecords.length > 0 ? (
                  <Text
                    style={{
                      color: colors.onSurfaceVariant,
                      fontFamily: SANS_FONT.semiBold,
                      fontSize: 11,
                      letterSpacing: 1.4,
                      textTransform: "uppercase",
                      paddingHorizontal: 4,
                      marginTop: 6,
                    }}
                  >
                    Needs Attention
                  </Text>
                ) : null}
              </View>

              <Host
                style={{ flex: 1 }}
                colorScheme={isDark ? "dark" : "light"}
                seedColor={seedColor}
              >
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
                    contentPadding={{ start: 16, end: 16, top: 8, bottom: 112 }}
                    verticalArrangement={{ spacedBy: 3 }}
                  >
                    {attentionRecords.length === 0 ? (
                      <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                        <View style={styles.emptyState}>
                          <ShieldCheck
                            size={42}
                            color={colors.onSurfaceVariant}
                            strokeWidth={1.75}
                          />
                          <Text
                            style={{
                              color: colors.onSurface,
                              fontFamily: SANS_FONT.semiBold,
                              fontSize: 17,
                              marginTop: 8,
                            }}
                          >
                            {records.length === 0
                              ? "No passwords saved"
                              : "All passwords are strong"}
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
                            {records.length === 0
                              ? "Add or import passwords to check your vault security."
                              : "No weak or fair passwords found in your vault."}
                          </Text>
                        </View>
                      </RNHostView>
                    ) : (
                      attentionRecords.map(({ record, score, label }, index) => {
                        const badge = getStrengthBadgeStyle(score);
                        const accountLabel = record.email || record.username;

                        return (
                          <Row
                            key={record.id}
                            modifiers={[
                              fillMaxWidth(),
                              clip(getGroupedItemShape(index, attentionRecords.length)),
                              background(colors.surfaceContainer),
                              clickable(() =>
                                router.push({
                                  pathname: "/vault/[id]",
                                  params: { id: record.id },
                                }),
                              ),
                              padding(16, 13, 16, 13),
                            ]}
                            horizontalArrangement={{ spacedBy: 14 }}
                            verticalAlignment="center"
                          >
                            <RNHostView matchContents>
                              <VaultFavicon site={record.site} />
                            </RNHostView>

                            <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 4 }}>
                              <ComposeText style={{ typography: "titleMedium" }} maxLines={1}>
                                {record.site}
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
                                    {label}
                                  </ComposeText>
                                </Row>

                                {accountLabel ? (
                                  <ComposeText
                                    color={colors.onSurfaceVariant}
                                    style={{ typography: "bodySmall" }}
                                    maxLines={1}
                                  >
                                    {accountLabel}
                                  </ComposeText>
                                ) : null}
                              </Row>
                            </Column>
                          </Row>
                        );
                      })
                    )}
                  </LazyColumn>
                </PullToRefreshBox>
              </Host>
            </View>
          )}
        </TabTransitionView>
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
  flex: {
    flex: 1,
  },
  staticHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 14,
  },
  medallion: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 96,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 28,
    paddingVertical: 56,
  },
});
