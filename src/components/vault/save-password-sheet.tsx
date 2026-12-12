import {
  Button,
  Column,
  Text as ComposeText,
  FilledTonalIconButton,
  Host,
  IconButton,
  LoadingIndicator,
  ModalBottomSheet,
  OutlinedTextField,
  RNHostView,
  Row,
  type TextFieldRef,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import {
  clip,
  fillMaxWidth,
  imePadding,
  padding,
  Shapes,
  size,
  verticalScroll,
  weight,
} from "@expo/ui/jetpack-compose/modifiers";
import * as Haptics from "expo-haptics";
import { Eye, EyeOff, Info, Sparkles } from "lucide-react-native";
import { useRef, useState } from "react";
import { Platform, ToastAndroid, View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";
import { SERIF_FONT } from "@/lib/fonts";
import { generatePassword } from "@/lib/password";
import { saveVaultRecord, updateVaultRecord, type VaultRecord } from "@/lib/vault";
import { useSecurityActivityStore } from "@/stores/security-activity-store";

interface SavePasswordSheetProps {
  visible: boolean;
  initialPassword?: string;
  record?: VaultRecord | null;
  onDismiss: () => void;
  onSaved?: (record: VaultRecord) => void;
}

export function SavePasswordSheet({
  visible,
  initialPassword = "",
  record = null,
  onDismiss,
  onSaved,
}: SavePasswordSheetProps) {
  if (!visible) {
    return null;
  }

  return (
    <SavePasswordSheetContent
      key={record?.id ?? "new"}
      initialPassword={initialPassword}
      record={record}
      onDismiss={onDismiss}
      onSaved={onSaved}
    />
  );
}

function SavePasswordSheetContent({
  initialPassword = "",
  record = null,
  onDismiss,
  onSaved,
}: Omit<SavePasswordSheetProps, "visible">) {
  const { isDark, seedColor, colors } = useAppColors();
  const isEditing = Boolean(record);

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
      onSaved?.(saved);
      onDismiss();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save password.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", width: 0, height: 0 }}>
      <Host colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <ModalBottomSheet
          onDismissRequest={onDismiss}
          skipPartiallyExpanded
          containerColor={colors.surfaceContainerLow}
          contentColor={colors.onSurface}
        >
          <Column
            modifiers={[fillMaxWidth(), verticalScroll(), imePadding(), padding(20, 4, 20, 80)]}
            verticalArrangement={{ spacedBy: 14 }}
          >
            <Column verticalArrangement={{ spacedBy: 2 }}>
              <ComposeText
                style={{ typography: "headlineSmall", fontFamily: SERIF_FONT.semiBold }}
                color={colors.onBackground}
              >
                {isEditing ? "Edit password" : "Save password"}
              </ComposeText>

              <ComposeText style={{ typography: "bodySmall" }} color={colors.onSurfaceVariant}>
                {isEditing
                  ? "Update encrypted credentials in your vault."
                  : "Store encrypted credentials in your vault."}
              </ComposeText>
            </Column>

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
              modifiers={[fillMaxWidth(), clip(Shapes.RoundedCorner(16))]}
              contentPadding={{ top: 14, bottom: 14, start: 20, end: 20 }}
              enabled={!isSaving}
              colors={{
                containerColor: colors.primary,
                contentColor: colors.onPrimary,
              }}
              onClick={() => void handleSave()}
            >
              {isSaving ? (
                <LoadingIndicator modifiers={[size(20, 20)]} color={colors.onPrimary} />
              ) : (
                <ComposeText style={{ typography: "labelLarge" }}>
                  {isEditing ? "Save changes" : "Save password"}
                </ComposeText>
              )}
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
        </ModalBottomSheet>
      </Host>
    </View>
  );
}
