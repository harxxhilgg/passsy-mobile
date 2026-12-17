import {
  BasicAlertDialog,
  Box,
  Button,
  Column,
  Text as ComposeText,
  FilledTonalButton,
  Host,
  LoadingIndicator,
  RNHostView,
  Row,
  Shape,
  Surface,
} from "@expo/ui/jetpack-compose";
import { alpha, fillMaxWidth, paddingAll, size, weight } from "@expo/ui/jetpack-compose/modifiers";
import { Info } from "lucide-react-native";
import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { SERIF_FONT } from "@/lib/fonts";

interface LogoutDialogProps {
  visible: boolean;
  isLoggingOut: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function LogoutDialog({ visible, isLoggingOut, onConfirm, onDismiss }: LogoutDialogProps) {
  const { isDark, seedColor, colors } = useAppColors();

  if (!visible) return null;

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", width: 0, height: 0 }}>
      <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <BasicAlertDialog
          onDismissRequest={() => {
            if (!isLoggingOut) onDismiss();
          }}
        >
          <Surface
            shape={Shape.RoundedCorner({
              cornerRadii: {
                topStart: 28,
                topEnd: 28,
                bottomStart: 28,
                bottomEnd: 28,
              },
            })}
            color={colors.surfaceContainerHigh}
          >
            <Column
              modifiers={[fillMaxWidth(), paddingAll(24)]}
              verticalArrangement={{ spacedBy: 16 }}
            >
              <RNHostView matchContents>
                <Text
                  style={{ color: colors.onSurface, fontFamily: SERIF_FONT.semiBold }}
                  className="text-2xl"
                >
                  Log out of Passsy?
                </Text>
              </RNHostView>

              <ComposeText color={colors.onSurfaceVariant} style={{ typography: "bodyMedium" }}>
                Are you sure you want to log out?
              </ComposeText>

              <Column verticalArrangement={{ spacedBy: 8 }}>
                <RNHostView matchContents>
                  <Info size={16} color={colors.onSurfaceVariant} />
                </RNHostView>
                <ComposeText style={{ typography: "bodySmall" }} color={colors.onSurfaceVariant}>
                  By continuing, you will be logged out and will need to sign in again to access
                  your vault.
                </ComposeText>
              </Column>

              <Row
                modifiers={[fillMaxWidth()]}
                horizontalArrangement={{ spacedBy: 2 }}
                verticalAlignment="center"
              >
                <FilledTonalButton
                  modifiers={[weight(1)]}
                  enabled={!isLoggingOut}
                  shape={Shape.RoundedCorner({
                    cornerRadii: {
                      topStart: 20,
                      bottomStart: 20,
                      topEnd: 4,
                      bottomEnd: 4,
                    },
                  })}
                  contentPadding={{ top: 12, bottom: 12, start: 16, end: 16 }}
                  colors={{
                    containerColor: colors.surfaceContainer,
                    contentColor: colors.onSurface,
                  }}
                  onClick={onDismiss}
                >
                  <ComposeText style={{ typography: "labelLarge" }}>Cancel</ComposeText>
                </FilledTonalButton>

                <Button
                  modifiers={[weight(1)]}
                  enabled={!isLoggingOut}
                  shape={Shape.RoundedCorner({
                    cornerRadii: {
                      topStart: 4,
                      bottomStart: 4,
                      topEnd: 20,
                      bottomEnd: 20,
                    },
                  })}
                  contentPadding={{ top: 12, bottom: 12, start: 16, end: 16 }}
                  colors={{
                    containerColor: colors.error,
                    contentColor: colors.onError,
                  }}
                  onClick={onConfirm}
                >
                  <Box contentAlignment="center">
                    <ComposeText
                      modifiers={isLoggingOut ? [alpha(0)] : undefined}
                      style={{ typography: "labelLarge" }}
                    >
                      Log out
                    </ComposeText>
                    {isLoggingOut ? (
                      <LoadingIndicator color={colors.onError} modifiers={[size(18, 18)]} />
                    ) : null}
                  </Box>
                </Button>
              </Row>
            </Column>
          </Surface>
        </BasicAlertDialog>
      </Host>
    </View>
  );
}
