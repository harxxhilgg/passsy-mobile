import MaskedViewRaw from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import type { ComponentType, ReactElement, ReactNode } from "react";
import { Text, type TextProps } from "react-native";

// React 19 JSX compatibility wrapper for @react-native-masked-view/masked-view types
const MaskedView = MaskedViewRaw as unknown as ComponentType<{
  maskElement: ReactElement;
  children?: ReactNode;
}>;

interface GradientTextProps extends TextProps {
  colors: readonly [string, string];
  children: string;
}

export function GradientText({ colors, style, children, ...props }: GradientTextProps) {
  return (
    <MaskedView
      maskElement={
        <Text {...props} style={[style, { backgroundColor: "transparent" }]}>
          {children}
        </Text>
      }
    >
      <LinearGradient
        colors={[colors[0], colors[1]]}
        start={{ x: 0.5, y: 0.08 }}
        end={{ x: 0.5, y: 0.95 }}
      >
        <Text {...props} style={[style, { opacity: 0 }]}>
          {children}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
}
