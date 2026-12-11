import { Image } from "expo-image";
import { Globe } from "lucide-react-native";
import { useMemo, useState } from "react";
import { View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";
import { getCleanDomain, getFaviconUrl, isValidFaviconDomain } from "@/lib/vault";

interface VaultFaviconProps {
  site: string;
}

export function VaultFavicon({ site }: VaultFaviconProps) {
  const { colors } = useAppColors();
  const [hasError, setHasError] = useState(false);

  const domain = useMemo(() => getCleanDomain(site), [site]);
  const showImage = isValidFaviconDomain(domain) && !hasError;

  return (
    <View
      style={{
        backgroundColor: colors.surfaceContainerHigh,
        borderColor: colors.outlineVariant,
      }}
      className="h-10 w-10 items-center justify-center overflow-hidden rounded-xl border"
    >
      {showImage ? (
        <Image
          source={{ uri: getFaviconUrl(domain) }}
          style={{ width: 22, height: 22, borderRadius: 4 }}
          contentFit="contain"
          onError={() => setHasError(true)}
        />
      ) : (
        <Globe size={18} color={colors.onSurfaceVariant} />
      )}
    </View>
  );
}
