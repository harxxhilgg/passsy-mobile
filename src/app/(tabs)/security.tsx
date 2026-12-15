import {
  Column,
  Text as ComposeText,
  ContainedLoadingIndicator,
  Host,
  LazyColumn,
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
import { router } from "expo-router";
import { ShieldCheck } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { SecurityScoreRing } from "@/components/security/security-score-ring";
import { getGroupedItemShape } from "@/components/ui/settings-section";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { Text } from "@/components/ui/text";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import { calcPasswordStrength, getStrengthLabel } from "@/lib/password";
import { calculateVaultSecurityScore } from "@/lib/security";
import { fetchVaultRecords, type VaultRecord } from "@/lib/vault";
import { useAuthStore } from "@/stores/auth-store";
import { useVaultStore } from "@/stores/vault-store";

interface AttentionRecord {
  record: VaultRecord;
  score: number;
  label: string;
}

export default function SecurityScreen() {
  const { isDark, seedColor, colors } = useAppColors();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;

  const records = useVaultStore((state) => state.records);
  const setRecords = useVaultStore((state) => state.setRecords);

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
        text1: "You're offline.",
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
            text1: "You're offline.",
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

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: colors.background }}
      className="pt-3"
    >
      <TabTransitionView>
        <View className="flex-1 gap-3">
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
                {showLoading ? (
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
                ) : (
                  <>
                    <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                      <View className="pb-4 pt-1">
                        <SecurityScoreRing score={securityScore} securedCount={records.length} />
                      </View>
                    </RNHostView>

                    {attentionRecords.length > 0 ? (
                      <Row
                        modifiers={[fillMaxWidth(), padding(2, 4, 0, 10)]}
                        horizontalArrangement="spaceBetween"
                        verticalAlignment="center"
                      >
                        <ComposeText
                          color={colors.onSurfaceVariant}
                          style={{ typography: "labelMedium", fontWeight: "bold" }}
                        >
                          NEEDS ATTENTION
                        </ComposeText>
                      </Row>
                    ) : null}

                    {attentionRecords.length === 0 ? (
                      <RNHostView matchContents modifiers={[fillMaxWidth()]}>
                        <View className="items-center justify-center gap-2 px-6 py-16">
                          <ShieldCheck
                            size={42}
                            color={colors.onSurfaceVariant}
                            strokeWidth={1.75}
                          />
                          <Text
                            style={{ color: colors.onSurface }}
                            className="mt-2 text-lg font-medium"
                          >
                            {records.length === 0
                              ? "No passwords saved"
                              : "All passwords are strong"}
                          </Text>
                          <Text
                            style={{ color: colors.onSurfaceVariant }}
                            className="text-center text-sm"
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
                              <ComposeText style={{ typography: "titleMedium" }}>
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
                  </>
                )}
              </LazyColumn>
            </PullToRefreshBox>
          </Host>
        </View>
      </TabTransitionView>
    </SafeAreaView>
  );
}
