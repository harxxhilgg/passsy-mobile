import {
  Box,
  Button,
  Column,
  Text as ComposeText,
  FilledTonalIconButton,
  Host,
  IconButton,
  LoadingIndicator,
  OutlinedTextField,
  RNHostView,
  Row,
  type TextFieldRef,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import {
  alpha,
  clip,
  fillMaxSize,
  fillMaxWidth,
  imePadding,
  padding,
  Shapes,
  size,
  verticalScroll,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { Eye, EyeOff, Info, Sparkles } from "lucide-react-native";
import { useLayoutEffect, useRef, useState } from "react";
import { Platform, ToastAndroid } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppColors } from "@/hooks/use-app-colors";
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

  return (
    <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.background }}>
      <Host style={{ flex: 1 }} colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <Column
          modifiers={[fillMaxSize(), verticalScroll(), imePadding(), padding(20, 12, 20, 32)]}
          verticalArrangement={{ spacedBy: 18 }}
        >
          <ComposeText style={{ typography: "bodySmall" }} color={colors.onSurfaceVariant}>
            {isEditing
              ? "Update encrypted credentials in your vault."
              : "Store encrypted credentials in your vault."}
          </ComposeText>

          <OutlinedTextField
            value={siteState}
            onValueChange={(text) => {
              siteRef.current = text;
            }}
            singleLine
            keyboardOptions={{
              capitalization: "none",
              autoCorrectEnabled: false,
              imeAction: "next",
            }}
            modifiers={[fillMaxWidth()]}
          >
            <OutlinedTextField.Label>
              <ComposeText>Site</ComposeText>
            </OutlinedTextField.Label>

            <OutlinedTextField.Placeholder>
              <ComposeText>github.com</ComposeText>
            </OutlinedTextField.Placeholder>
          </OutlinedTextField>

          <OutlinedTextField
            value={emailState}
            onValueChange={(text) => {
              emailRef.current = text;
            }}
            singleLine
            keyboardOptions={{
              keyboardType: "email",
              capitalization: "none",
              autoCorrectEnabled: false,
              imeAction: "next",
            }}
            modifiers={[fillMaxWidth()]}
          >
            <OutlinedTextField.Label>
              <ComposeText>Email</ComposeText>
            </OutlinedTextField.Label>

            <OutlinedTextField.Placeholder>
              <ComposeText>you@example.com</ComposeText>
            </OutlinedTextField.Placeholder>
          </OutlinedTextField>

          <OutlinedTextField
            value={usernameState}
            onValueChange={(text) => {
              usernameRef.current = text;
            }}
            singleLine
            keyboardOptions={{
              capitalization: "none",
              autoCorrectEnabled: false,
              imeAction: "next",
            }}
            modifiers={[fillMaxWidth()]}
          >
            <OutlinedTextField.Label>
              <ComposeText>Username (optional)</ComposeText>
            </OutlinedTextField.Label>

            <OutlinedTextField.Placeholder>
              <ComposeText>@handle</ComposeText>
            </OutlinedTextField.Placeholder>
          </OutlinedTextField>

          <Row
            modifiers={[fillMaxWidth()]}
            horizontalArrangement={{ spacedBy: 8 }}
            verticalAlignment="center"
          >
            <OutlinedTextField
              ref={passwordFieldRef}
              value={passwordState}
              onValueChange={(text) => {
                passwordRef.current = text;
              }}
              singleLine
              visualTransformation={showPassword ? "none" : "password"}
              keyboardOptions={{
                keyboardType: "password",
                capitalization: "none",
                autoCorrectEnabled: false,
                imeAction: "done",
              }}
              modifiers={[weight(1)]}
            >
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
                      <EyeOff size={18} color={colors.onSurfaceVariant} />
                    ) : (
                      <Eye size={18} color={colors.onSurfaceVariant} />
                    )}
                  </RNHostView>
                </IconButton>
              </OutlinedTextField.TrailingIcon>
            </OutlinedTextField>

            <FilledTonalIconButton
              onClick={handleGenerateStrongPassword}
              colors={{
                containerColor: colors.secondaryContainer,
                contentColor: colors.onSecondaryContainer,
              }}
              modifiers={[padding(0, 7, 0, 0), size(52, 52), clip(Shapes.RoundedCorner(16))]}
            >
              <RNHostView matchContents>
                <Sparkles size={20} color={colors.onSecondaryContainer} />
              </RNHostView>
            </FilledTonalIconButton>
          </Row>

          {errorMessage ? (
            <ComposeText style={{ typography: "bodySmall" }} color={colors.error}>
              {errorMessage}
            </ComposeText>
          ) : null}

          <Button
            modifiers={[fillMaxWidth(), padding(0, 6, 0, 0), clip(Shapes.RoundedCorner(16))]}
            contentPadding={{ top: 15, bottom: 15, start: 20, end: 20 }}
            enabled={!isSaving}
            colors={{
              containerColor: colors.primary,
              contentColor: colors.onPrimary,
            }}
            onClick={() => void handleSave()}
          >
            <Box contentAlignment="center">
              <ComposeText
                modifiers={isSaving ? [alpha(0)] : undefined}
                style={{ typography: "labelLarge" }}
              >
                {isEditing ? "Save changes" : "Save password"}
              </ComposeText>
              {isSaving ? (
                <LoadingIndicator modifiers={[size(20, 20)]} color={colors.onPrimary} />
              ) : null}
            </Box>
          </Button>

          <Column
            modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}
            verticalArrangement={{ spacedBy: 8 }}
          >
            <RNHostView matchContents>
              <Info size={16} color={colors.onSurfaceVariant} />
            </RNHostView>

            <ComposeText style={{ typography: "bodySmall" }} color={colors.onSurfaceVariant}>
              Make sure that you&apos;re saving your current password for this site.
            </ComposeText>
          </Column>
        </Column>
      </Host>
    </SafeAreaView>
  );
}
