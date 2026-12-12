import { Image } from "expo-image";
import { Globe } from "lucide-react-native";
import { useMemo, useState } from "react";
import { View } from "react-native";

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

  return (
    <View
      style={{
        backgroundColor: colors.surfaceContainerHigh,
        borderColor: colors.outlineVariant,
      }}
      className={
        isLarge
          ? "h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border"
          : "h-10 w-10 items-center justify-center overflow-hidden rounded-xl border"
      }
    >
      {showImage ? (
        <Image
          source={{ uri: getFaviconUrl(domain) }}
          style={
            isLarge
              ? { width: 34, height: 34, borderRadius: 6 }
              : { width: 22, height: 22, borderRadius: 4 }
          }
          contentFit="contain"
          onError={() => setHasError(true)}
        />
      ) : (
        <Globe size={isLarge ? 26 : 18} color={colors.onSurfaceVariant} />
      )}
    </View>
  );
}
