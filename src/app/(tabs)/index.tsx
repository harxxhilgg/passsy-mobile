import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, ToastAndroid, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PasswordDisplayCard } from "@/components/generator/password-display-card";
import { PasswordParameters } from "@/components/generator/password-parameters";
import { GradientText } from "@/components/ui/gradient-text";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { useAppColors } from "@/hooks/use-app-colors";
import { copyToClipboard } from "@/lib/clipboard";
import { DISPLAY_FONT, SANS_FONT } from "@/lib/fonts";
import { calcStrength, DEFAULT_LENGTH, generatePassword } from "@/lib/password";

export default function GenerateScreen() {
  const { isDark, monetActive, colors, satin } = useAppColors();

  const [length, setLength] = useState(DEFAULT_LENGTH);
  const [withNumbers, setWithNumbers] = useState(false);
  const [withSymbols, setWithSymbols] = useState(false);
  const [password, setPassword] = useState(() => generatePassword(DEFAULT_LENGTH, false, false));
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const regenerate = useCallback(
    (nextLength: number, nextNumbers: boolean, nextSymbols: boolean) => {
      setPassword(generatePassword(nextLength, nextNumbers, nextSymbols));
      setCopied(false);
    },
    [],
  );

  const handleChangeLength = (nextLength: number) => {
    setLength(nextLength);
    regenerate(nextLength, withNumbers, withSymbols);
  };

  const handleToggleNumbers = (enabled: boolean) => {
    setWithNumbers(enabled);
    regenerate(length, enabled, withSymbols);
  };

  const handleToggleSymbols = (enabled: boolean) => {
    setWithSymbols(enabled);
    regenerate(length, withNumbers, enabled);
  };

  const handleRegenerate = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    regenerate(length, withNumbers, withSymbols);
  };

  const handleCopy = async () => {
    await copyToClipboard(password);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    if (Platform.OS === "android") {
      ToastAndroid.show("Password copied (auto-clears in 30s)", ToastAndroid.SHORT);
    }

    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  const strengthScore = calcStrength(length, withNumbers, withSymbols);
  const topGlow =
    monetActive && isDark
      ? "rgba(155, 214, 234, 0.12)"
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
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <GradientText
                colors={satin.titleGradient}
                style={{
                  fontFamily: DISPLAY_FONT.semiBold,
                  fontSize: 34,
                  lineHeight: 38,
                  letterSpacing: -0.9,
                }}
              >
                Generator
              </GradientText>

              <Text
                style={{
                  color: colors.onSurfaceVariant,
                  fontFamily: SANS_FONT.regular,
                  fontSize: 14,
                  lineHeight: 20,
                }}
              >
                Create a cryptographically secure password.
              </Text>
            </View>

            <PasswordDisplayCard
              password={password}
              strengthScore={strengthScore}
              copied={copied}
              onRegenerate={handleRegenerate}
              onCopy={() => void handleCopy()}
              onSave={() =>
                router.push({ pathname: "/vault/form", params: { initialPassword: password } })
              }
            />

            <PasswordParameters
              length={length}
              withNumbers={withNumbers}
              withSymbols={withSymbols}
              onChangeLength={handleChangeLength}
              onToggleNumbers={handleToggleNumbers}
              onToggleSymbols={handleToggleSymbols}
            />
          </ScrollView>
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
  scroll: {
    flex: 1,
  },
  content: {
    gap: 24,
    paddingTop: 14,
    paddingBottom: 112,
  },
  header: {
    gap: 4,
    paddingHorizontal: 18,
  },
});
