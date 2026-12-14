import { copyToClipboard } from "@/lib/clipboard";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, ScrollView, ToastAndroid, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PasswordDisplayCard } from "@/components/generator/password-display-card";
import { PasswordParameters } from "@/components/generator/password-parameters";
import { TabTransitionView } from "@/components/ui/tab-transition-view";
import { Text } from "@/components/ui/text";
import { SavePasswordSheet } from "@/components/vault/save-password-sheet";
import { useAppColors } from "@/hooks/use-app-colors";
import { SERIF_FONT } from "@/lib/fonts";
import { calcStrength, DEFAULT_LENGTH, generatePassword } from "@/lib/password";

export default function GenerateScreen() {
  const { colors } = useAppColors();

  const [length, setLength] = useState(DEFAULT_LENGTH);
  const [withNumbers, setWithNumbers] = useState(false);
  const [withSymbols, setWithSymbols] = useState(false);
  const [password, setPassword] = useState(() => generatePassword(DEFAULT_LENGTH, false, false));
  const [copied, setCopied] = useState(false);
  const [isSaveSheetOpen, setIsSaveSheetOpen] = useState(false);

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

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <TabTransitionView>
        <ScrollView className="flex-1" contentContainerClassName="gap-6 pb-8 pt-3">
          <View className="gap-1 px-4">
            <Text
              style={{ color: colors.onBackground, fontFamily: SERIF_FONT.semiBold }}
              className="text-3xl"
            >
              Generator
            </Text>

            <Text style={{ color: colors.onSurfaceVariant }} className="text-sm">
              Create a cryptographically secure password.
            </Text>
          </View>

          <PasswordDisplayCard
            password={password}
            strengthScore={strengthScore}
            copied={copied}
            onRegenerate={handleRegenerate}
            onCopy={() => void handleCopy()}
            onSave={() => setIsSaveSheetOpen(true)}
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

      <SavePasswordSheet
        visible={isSaveSheetOpen}
        initialPassword={password}
        onDismiss={() => setIsSaveSheetOpen(false)}
      />
    </SafeAreaView>
  );
}
