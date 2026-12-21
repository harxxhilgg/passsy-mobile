import { Host, LoadingIndicator } from "@expo/ui/jetpack-compose";
import { size } from "@expo/ui/jetpack-compose/modifiers";
import { LinearGradient } from "expo-linear-gradient";
import { Info } from "lucide-react-native";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { GradientText } from "@/components/ui/gradient-text";
import { useAppColors } from "@/hooks/use-app-colors";
import { DISPLAY_FONT, SANS_FONT } from "@/lib/fonts";

interface DeleteRecordDialogProps {
  visible: boolean;
  site: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function DeleteRecordDialog({
  visible,
  site,
  isDeleting,
  onConfirm,
  onDismiss,
}: DeleteRecordDialogProps) {
  const { isDark, seedColor, colors, satin } = useAppColors();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!isDeleting) onDismiss();
      }}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          if (!isDeleting) onDismiss();
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.card,
            {
              backgroundColor: colors.surfaceContainerHigh,
              borderColor: satin.hairline,
            },
          ]}
        >
          <GradientText
            colors={satin.titleGradient}
            style={{
              fontFamily: DISPLAY_FONT.semiBold,
              fontSize: 25,
              lineHeight: 30,
              letterSpacing: -0.5,
            }}
          >
            Delete credential?
          </GradientText>

          <Text
            style={{
              color: colors.onSurface,
              fontFamily: SANS_FONT.regular,
              fontSize: 14.5,
              lineHeight: 21,
            }}
          >
            {`This will permanently remove ${site} from your vault.`}
          </Text>

          <View
            style={[
              styles.callout,
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: satin.hairline,
              },
            ]}
          >
            <Info size={16} color={colors.onSurfaceVariant} style={{ marginTop: 1 }} />
            <Text
              style={{
                color: colors.onSurfaceVariant,
                fontFamily: SANS_FONT.regular,
                fontSize: 12.5,
                lineHeight: 17,
              }}
            >
              Deleted credentials cannot be recovered once removed.
            </Text>
          </View>

          <View style={styles.actions}>
            <View
              style={[
                styles.cancelOuter,
                {
                  backgroundColor: colors.surfaceContainer,
                  borderColor: satin.hairline,
                },
              ]}
            >
              <Pressable
                disabled={isDeleting}
                onPress={onDismiss}
                android_ripple={{
                  color: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                }}
                style={styles.actionInner}
              >
                <Text
                  style={{
                    color: colors.onSurface,
                    fontFamily: SANS_FONT.medium,
                    fontSize: 14.5,
                  }}
                >
                  Cancel
                </Text>
              </Pressable>
            </View>

            <View style={styles.confirmOuter}>
              <Pressable disabled={isDeleting} onPress={onConfirm} style={styles.confirmPress}>
                <LinearGradient
                  colors={["#B9383A", "#831F22"]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={[styles.confirmGradient, { borderColor: "rgba(255, 255, 255, 0.28)" }]}
                >
                  {isDeleting ? (
                    <Host
                      style={{ width: 20, height: 20 }}
                      colorScheme={isDark ? "dark" : "light"}
                      seedColor={seedColor}
                    >
                      <LoadingIndicator color="#FFFFFF" modifiers={[size(18, 18)]} />
                    </Host>
                  ) : (
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontFamily: SANS_FONT.semiBold,
                        fontSize: 14.5,
                      }}
                    >
                      Delete
                    </Text>
                  )}
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.68)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 28,
    borderWidth: 1,
    padding: 24,
    gap: 16,
  },
  callout: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  cancelOuter: {
    flex: 1,
    height: 46,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    borderWidth: 1,
    overflow: "hidden",
  },
  actionInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmOuter: {
    flex: 1,
    height: 46,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    overflow: "hidden",
  },
  confirmPress: {
    flex: 1,
  },
  confirmGradient: {
    flex: 1,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
