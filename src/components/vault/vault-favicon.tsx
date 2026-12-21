import { Image } from "expo-image";
import { Globe } from "lucide-react-native";
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";
import { getCleanDomain, getFaviconUrl, isValidFaviconDomain } from "@/lib/vault";

interface VaultFaviconProps {
  site: string;
  size?: "md" | "lg";
}

export function VaultFavicon({ site, size = "md" }: VaultFaviconProps) {
  const { colors } = useAppColors();
  const [hasError, setHasError] = useState(false);

  const domain = useMemo(() => getCleanDomain(site), [site]);
  const showImage = isValidFaviconDomain(domain) && !hasError;
  const isLarge = size === "lg";
  const boxSize = isLarge ? 64 : 42;
  const imgSize = isLarge ? 32 : 22;

  return (
    <View
      style={[
        styles.circle,
        {
          width: boxSize,
          height: boxSize,
          borderRadius: boxSize / 2,
          backgroundColor: colors.background,
        },
      ]}
    >
      {showImage ? (
        <Image
          source={{ uri: getFaviconUrl(domain) }}
          style={{ width: imgSize, height: imgSize, borderRadius: imgSize / 2 }}
          contentFit="contain"
          onError={() => setHasError(true)}
        />
      ) : (
        <Globe size={isLarge ? 26 : 20} color={colors.onSurfaceVariant} strokeWidth={1.9} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
});
