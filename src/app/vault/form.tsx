import {
  Text as ComposeText,
  Host,
  IconButton,
  OutlinedTextField,
  RNHostView,
  type TextFieldRef,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth, size } from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { AtSign, Eye, EyeOff, Globe, Info, Lock, Mail, Sparkles } from "lucide-react-native";
import { useLayoutEffect, useRef, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, ToastAndroid, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { SatinButton } from "@/components/ui/satin-button";
import { SatinIconButton } from "@/components/ui/satin-icon-button";
import { useAppColors } from "@/hooks/use-app-colors";
import { SANS_FONT } from "@/lib/fonts";
import { generatePassword } from "@/lib/password";
import { saveVaultRecord, updateVaultRecord, type VaultRecord } from "@/lib/vault";
import { useSecurityActivityStore } from "@/stores/security-activity-store";
import { useVaultStore } from "@/stores/vault-store";

export default function VaultFormScreen() {
  const { id, initialPassword } = useLocalSearchParams<{
    id?: string;
    initialPassword?: string;
  }>();

  const recordId = Array.isArray(id) ? id[0] : id;
  const seedPassword = Array.isArray(initialPassword)
    ? (initialPassword[0] ?? "")
    : (initialPassword ?? "");

  const record = useVaultStore((state) =>
    recordId ? state.records.find((item) => item.id === recordId) : undefined,
  );

  return (
    <VaultPasswordForm
      key={record?.id ?? `new-${seedPassword}`}
      record={record ?? null}
      initialPassword={seedPassword}
    />
  );
}

interface VaultPasswordFormProps {
  record: VaultRecord | null;
  initialPassword: string;
}

function VaultPasswordForm({ record, initialPassword }: VaultPasswordFormProps) {
  const { isDark, seedColor, colors } = useAppColors();
  const navigation = useNavigation();
  const upsertRecord = useVaultStore((state) => state.upsertRecord);
  const isEditing = Boolean(record);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEditing ? "Edit password" : "Save password",
    });
  }, [isEditing, navigation]);

  const siteState = useNativeState(record?.site ?? "");
  const emailState = useNativeState(record?.email ?? "");
  const usernameState = useNativeState(record?.username ?? "");
  const passwordState = useNativeState(record?.password ?? initialPassword);

  const siteRef = useRef(siteState.value);
  const emailRef = useRef(emailState.value);
  const usernameRef = useRef(usernameState.value);
  const passwordRef = useRef(passwordState.value);
  const passwordFieldRef = useRef<TextFieldRef>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGenerateStrongPassword = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const nextPassword = generatePassword(32, true, true);
    passwordRef.current = nextPassword;
    void passwordFieldRef.current?.setText(nextPassword);
    setErrorMessage(null);
  };

  const handleSave = async () => {
    const trimmedSite = siteRef.current.trim();
    const trimmedEmail = emailRef.current.trim();
    const trimmedUsername = usernameRef.current.trim();
    const currentPassword = passwordRef.current;

    if (!trimmedSite) {
      setErrorMessage("Please enter a site or app name.");
      return;
    }
    if (!trimmedEmail && !trimmedUsername) {
      setErrorMessage("Please enter an email or username.");
      return;
    }
    if (!currentPassword) {
      setErrorMessage("Please enter or generate a password.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const saved = record
        ? await updateVaultRecord({
            id: record.id,
            site: trimmedSite,
            email: trimmedEmail,
            username: trimmedUsername || undefined,
            password: currentPassword,
          })
        : await saveVaultRecord({
            site: trimmedSite,
            email: trimmedEmail,
            username: trimmedUsername || undefined,
            password: currentPassword,
          });

      upsertRecord(saved);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      useSecurityActivityStore.getState().logActivity({
        recordId: saved.id,
        site: saved.site,
        action: isEditing ? "updated" : "added",
        passwordLength: saved.passwordLength,
      });
      if (Platform.OS === "android") {
        ToastAndroid.show(
          isEditing ? "Password updated" : "Password saved to vault",
          ToastAndroid.SHORT,
        );
      }
      router.back();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save password.");
    } finally {
      setIsSaving(false);
    }
  };

  const fieldColors = {
    focusedContainerColor: isDark ? "#121215" : "#FFFFFF",
    unfocusedContainerColor: isDark ? "#121215" : "#FFFFFF",
    focusedBorderColor: isDark ? "rgba(255, 255, 255, 0.58)" : "#18181B",
    unfocusedBorderColor: isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(18, 18, 20, 0.16)",
    focusedTextColor: colors.onSurface,
    unfocusedTextColor: colors.onSurface,
    focusedLabelColor: colors.onBackground,
    unfocusedLabelColor: colors.onSurfaceVariant,
    focusedPlaceholderColor: colors.onSurfaceVariant,
    unfocusedPlaceholderColor: colors.onSurfaceVariant,
    cursorColor: colors.primary,
  };

  return (
    <SafeAreaView edges={["bottom"]} style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            color: colors.onSurfaceVariant,
            fontFamily: SANS_FONT.regular,
            fontSize: 14,
            lineHeight: 20,
            paddingHorizontal: 2,
          }}
        >
          {isEditing
            ? "Update encrypted credentials in your vault."
            : "Store encrypted credentials in your vault."}
        </Text>

        <Host
          matchContents={{ vertical: true }}
          style={{ width: "100%" }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <OutlinedTextField
            value={siteState}
            onValueChange={(text) => {
              siteRef.current = text;
              if (errorMessage) setErrorMessage(null);
            }}
            singleLine
            colors={fieldColors}
            keyboardOptions={{
              capitalization: "none",
              autoCorrectEnabled: false,
              imeAction: "next",
            }}
            modifiers={[fillMaxWidth()]}
          >
            <OutlinedTextField.LeadingIcon>
              <RNHostView matchContents>
                <Globe size={18} color={colors.onSurfaceVariant} strokeWidth={1.85} />
              </RNHostView>
            </OutlinedTextField.LeadingIcon>
            <OutlinedTextField.Label>
              <ComposeText>Site</ComposeText>
            </OutlinedTextField.Label>
            <OutlinedTextField.Placeholder>
              <ComposeText>github.com</ComposeText>
            </OutlinedTextField.Placeholder>
          </OutlinedTextField>
        </Host>

        <Host
          matchContents={{ vertical: true }}
          style={{ width: "100%" }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <OutlinedTextField
            value={emailState}
            onValueChange={(text) => {
              emailRef.current = text;
              if (errorMessage) setErrorMessage(null);
            }}
            singleLine
            colors={fieldColors}
            keyboardOptions={{
              keyboardType: "email",
              capitalization: "none",
              autoCorrectEnabled: false,
              imeAction: "next",
            }}
            modifiers={[fillMaxWidth()]}
          >
            <OutlinedTextField.LeadingIcon>
              <RNHostView matchContents>
                <Mail size={18} color={colors.onSurfaceVariant} strokeWidth={1.85} />
              </RNHostView>
            </OutlinedTextField.LeadingIcon>
            <OutlinedTextField.Label>
              <ComposeText>Email</ComposeText>
            </OutlinedTextField.Label>
            <OutlinedTextField.Placeholder>
              <ComposeText>you@example.com</ComposeText>
            </OutlinedTextField.Placeholder>
          </OutlinedTextField>
        </Host>

        <Host
          matchContents={{ vertical: true }}
          style={{ width: "100%" }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <OutlinedTextField
            value={usernameState}
            onValueChange={(text) => {
              usernameRef.current = text;
            }}
            singleLine
            colors={fieldColors}
            keyboardOptions={{
              capitalization: "none",
              autoCorrectEnabled: false,
              imeAction: "next",
            }}
            modifiers={[fillMaxWidth()]}
          >
            <OutlinedTextField.LeadingIcon>
              <RNHostView matchContents>
                <AtSign size={18} color={colors.onSurfaceVariant} strokeWidth={1.85} />
              </RNHostView>
            </OutlinedTextField.LeadingIcon>
            <OutlinedTextField.Label>
              <ComposeText>Username (optional)</ComposeText>
            </OutlinedTextField.Label>
            <OutlinedTextField.Placeholder>
              <ComposeText>@handle</ComposeText>
            </OutlinedTextField.Placeholder>
          </OutlinedTextField>
        </Host>

        <View style={styles.passwordRow}>
          <View style={styles.flex}>
            <Host
              matchContents={{ vertical: true }}
              style={{ width: "100%" }}
              colorScheme={isDark ? "dark" : "light"}
              seedColor={seedColor}
            >
              <OutlinedTextField
                ref={passwordFieldRef}
                value={passwordState}
                onValueChange={(text) => {
                  passwordRef.current = text;
                  if (errorMessage) setErrorMessage(null);
                }}
                singleLine
                colors={fieldColors}
                visualTransformation={showPassword ? "none" : "password"}
                keyboardOptions={{
                  keyboardType: "password",
                  capitalization: "none",
                  autoCorrectEnabled: false,
                  imeAction: "done",
                }}
                modifiers={[fillMaxWidth()]}
              >
                <OutlinedTextField.LeadingIcon>
                  <RNHostView matchContents>
                    <Lock size={18} color={colors.onSurfaceVariant} strokeWidth={1.85} />
                  </RNHostView>
                </OutlinedTextField.LeadingIcon>
                <OutlinedTextField.Label>
                  <ComposeText>Password</ComposeText>
                </OutlinedTextField.Label>
                <OutlinedTextField.TrailingIcon>
                  <IconButton
                    onClick={() => setShowPassword((prev) => !prev)}
                    modifiers={[size(40, 40)]}
                  >
                    <RNHostView matchContents>
                      {showPassword ? (
                        <EyeOff size={18} color={colors.onSurfaceVariant} strokeWidth={1.85} />
                      ) : (
                        <Eye size={18} color={colors.onSurfaceVariant} strokeWidth={1.85} />
                      )}
                    </RNHostView>
                  </IconButton>
                </OutlinedTextField.TrailingIcon>
              </OutlinedTextField>
            </Host>
          </View>

          <View style={styles.sparklesOffset}>
            <SatinIconButton
              size={54}
              borderRadius={16}
              accessibilityLabel="Generate strong 32-character password"
              onPress={handleGenerateStrongPassword}
            >
              <Sparkles size={20} color={colors.onSurface} strokeWidth={1.9} />
            </SatinIconButton>
          </View>
        </View>

        {errorMessage ? (
          <Animated.Text
            entering={FadeIn.duration(180)}
            exiting={FadeOut.duration(140)}
            style={{
              color: colors.error,
              fontFamily: SANS_FONT.medium,
              fontSize: 13,
              paddingHorizontal: 4,
            }}
          >
            {errorMessage}
          </Animated.Text>
        ) : null}

        <Animated.View layout={LinearTransition.duration(200)} style={styles.footerGroup}>
          <SatinButton
            label={isEditing ? "Save changes" : "Save password"}
            isLoading={isSaving}
            onPress={() => void handleSave()}
          />

          <View style={styles.footnote}>
            <Info size={15} color={colors.onSurfaceVariant} strokeWidth={1.85} />
            <Text
              style={{
                color: colors.onSurfaceVariant,
                fontFamily: SANS_FONT.regular,
                fontSize: 12,
                lineHeight: 18,
              }}
            >
              Make sure that you&apos;re saving your current password for this site.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 16,
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sparklesOffset: {
    paddingTop: 6,
  },
  footerGroup: {
    gap: 16,
    marginTop: 6,
  },
  footnote: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 4,
  },
});
