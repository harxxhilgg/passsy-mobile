import {
  BasicAlertDialog,
  Button,
  Column,
  Text as ComposeText,
  FilledTonalButton,
  Host,
  RNHostView,
  Row,
  Shape,
  Surface,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth, padding, paddingAll, weight } from "@expo/ui/jetpack-compose/modifiers";
import { ShieldAlert } from "lucide-react-native";
import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { useAppColors } from "@/hooks/use-app-colors";
import { SERIF_FONT } from "@/lib/fonts";

interface OpenWebsiteDialogProps {
  visible: boolean;
  url: string;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function OpenWebsiteDialog({ visible, url, onConfirm, onDismiss }: OpenWebsiteDialogProps) {
  const { isDark, seedColor, colors } = useAppColors();

  if (!visible) return null;

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", width: 0, height: 0 }}>
      <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <BasicAlertDialog onDismissRequest={onDismiss}>
          <Surface
            shape={Shape.RoundedCorner({
              cornerRadii: {
                topStart: 28,
                topEnd: 28,
                bottomStart: 28,
                bottomEnd: 28,
              },
            })}
            color={colors.surfaceContainer}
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
                  Open external website?
                </Text>
              </RNHostView>

              <Column verticalArrangement={{ spacedBy: 10 }}>
                <ComposeText color={colors.onSurfaceVariant} style={{ typography: "bodyMedium" }}>
                  You are about to leave Passsy and open:
                </ComposeText>
                <Surface
                  modifiers={[fillMaxWidth()]}
                  shape={Shape.RoundedCorner({
                    cornerRadii: {
                      topStart: 20,
                      topEnd: 20,
                      bottomStart: 20,
                      bottomEnd: 20,
                    },
                  })}
                  color={colors.surfaceContainerHigh}
                >
                  <ComposeText
                    color={colors.onSurface}
                    maxLines={3}
                    overflow="ellipsis"
                    modifiers={[fillMaxWidth(), padding(14, 10, 14, 10)]}
                    style={{ typography: "bodyMedium", fontFamily: "monospace" }}
                  >
                    {url}
                  </ComposeText>
                </Surface>
              </Column>

              <Column verticalArrangement={{ spacedBy: 8 }}>
                <RNHostView matchContents>
                  <ShieldAlert size={16} color={colors.onSurfaceVariant} />
                </RNHostView>
                <ComposeText style={{ typography: "bodySmall" }} color={colors.onSurfaceVariant}>
                  Verify that you trust this URL before signing in or entering sensitive details.
                </ComposeText>
              </Column>

              <Row
                modifiers={[fillMaxWidth()]}
                horizontalArrangement={{ spacedBy: 2 }}
                verticalAlignment="center"
              >
                <FilledTonalButton
                  modifiers={[weight(1)]}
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
                    containerColor: colors.surfaceContainerHigh,
                    contentColor: colors.onSurface,
                  }}
                  onClick={onDismiss}
                >
                  <ComposeText style={{ typography: "labelLarge" }}>Cancel</ComposeText>
                </FilledTonalButton>

                <Button
                  modifiers={[weight(1)]}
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
                    containerColor: colors.primary,
                    contentColor: colors.onPrimary,
                  }}
                  onClick={onConfirm}
                >
                  <ComposeText color={colors.onPrimary} style={{ typography: "labelLarge" }}>
                    Open
                  </ComposeText>
                </Button>
              </Row>
            </Column>
          </Surface>
        </BasicAlertDialog>
      </Host>
    </View>
  );
}
