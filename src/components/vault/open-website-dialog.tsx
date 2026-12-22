import { LinearGradient } from "expo-linear-gradient";
import { Globe, ShieldAlert } from "lucide-react-native";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { GradientText } from "@/components/ui/gradient-text";
import { useAppColors } from "@/hooks/use-app-colors";
import { DISPLAY_FONT, MONO_FONT, SANS_FONT } from "@/lib/fonts";

interface OpenWebsiteDialogProps {
  visible: boolean;
  url: string;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function OpenWebsiteDialog({ visible, url, onConfirm, onDismiss }: OpenWebsiteDialogProps) {
  const { isDark, colors, satin } = useAppColors();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <Pressable style={styles.backdrop} onPress={onDismiss}>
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
            Open external website?
          </GradientText>

          <Text
            style={{
              color: colors.onSurfaceVariant,
              fontFamily: SANS_FONT.regular,
              fontSize: 14,
            }}
          >
            You are about to leave Passsy and open:
          </Text>

          <View
            style={[
              styles.urlBox,
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: satin.hairline,
              },
            ]}
          >
            <Globe size={16} color={colors.onSurfaceVariant} strokeWidth={1.9} />
            <Text
              numberOfLines={2}
              style={{
                flex: 1,
                color: colors.onSurface,
                fontFamily: MONO_FONT.regular,
                fontSize: 13.5,
              }}
            >
              {url}
            </Text>
          </View>

          <View style={styles.warningRow}>
            <ShieldAlert
              size={16}
              color={isDark ? "#FACC15" : "#CA8A04"}
              style={{ marginTop: 2 }}
            />
            <Text
              style={{
                color: colors.onSurfaceVariant,
                fontFamily: SANS_FONT.regular,
                fontSize: 12.5,
                lineHeight: 17,
              }}
            >
              Verify that you trust this URL before signing in or entering sensitive details.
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
              <Pressable
                onPress={onConfirm}
                android_ripple={{
                  color: isDark ? "rgba(0, 0, 0, 0.16)" : "rgba(255, 255, 255, 0.24)",
                  foreground: true,
                }}
                style={styles.confirmPress}
              >
                <LinearGradient
                  colors={[satin.buttonGradient[0], satin.buttonGradient[1]]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={[styles.confirmGradient, { borderColor: satin.buttonRim }]}
                >
                  <Text
                    style={{
                      color: satin.buttonText,
                      fontFamily: SANS_FONT.semiBold,
                      fontSize: 14.5,
                    }}
                  >
                    Open
                  </Text>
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
  urlBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  warningRow: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 2,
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
