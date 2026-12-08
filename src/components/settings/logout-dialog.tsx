import {
  AlertDialog,
  Host,
  Text as ComposeText,
  TextButton,
} from "@expo/ui/jetpack-compose";
import { View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";

interface LogoutDialogProps {
  visible: boolean;
  isLoggingOut: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function LogoutDialog({
  visible,
  isLoggingOut,
  onConfirm,
  onDismiss,
}: LogoutDialogProps) {
  const { isDark, seedColor, colors } = useAppColors();

  if (!visible) return null;

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", width: 0, height: 0 }}>
      <Host
        matchContents
        colorScheme={isDark ? "dark" : "light"}
        seedColor={seedColor}
      >
        <AlertDialog
          onDismissRequest={() => {
            if (!isLoggingOut) onDismiss();
          }}
        >
          <AlertDialog.Title>
            <ComposeText>Log out of Passsy?</ComposeText>
          </AlertDialog.Title>

          <AlertDialog.Text>
            <ComposeText>
              You will need to sign in with Google again to access your vault.
            </ComposeText>
          </AlertDialog.Text>

          <AlertDialog.ConfirmButton>
            <TextButton
              enabled={!isLoggingOut}
              colors={{ contentColor: colors.error }}
              onClick={onConfirm}
            >
              <ComposeText>{isLoggingOut ? "Logging out..." : "Log out"}</ComposeText>
            </TextButton>
          </AlertDialog.ConfirmButton>

          <AlertDialog.DismissButton>
            <TextButton
              enabled={!isLoggingOut}
              colors={{ contentColor: colors.onSurfaceVariant }}
              onClick={onDismiss}
            >
              <ComposeText>Cancel</ComposeText>
            </TextButton>
          </AlertDialog.DismissButton>
        </AlertDialog>
      </Host>
    </View>
  );
}
