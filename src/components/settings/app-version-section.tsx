import { BadgeExclamationPoint } from "lucide-react-native";
import { ToastAndroid } from "react-native";

import { SatinListRow, SatinListSection } from "@/components/ui/satin-list-row";
import { useAppColors } from "@/hooks/use-app-colors";
import { type AppBuildInfo, formatAppBuildLabel } from "@/lib/build-info";
import { copyToClipboard } from "@/lib/clipboard";

interface AppVersionSectionProps {
  buildInfo: AppBuildInfo;
}

export function AppVersionSection({ buildInfo }: AppVersionSectionProps) {
  const { colors } = useAppColors();
  const versionLabel = formatAppBuildLabel(buildInfo);

  const handleCopyVersion = async () => {
    await copyToClipboard(versionLabel, { autoClearMs: 300000 });
    ToastAndroid.show("Version copied to clipboard", ToastAndroid.SHORT);
  };

  return (
    <SatinListSection title="App Info">
      <SatinListRow
        title="Version"
        subtitle={versionLabel}
        index={0}
        count={1}
        onPress={() => void handleCopyVersion()}
        icon={<BadgeExclamationPoint size={20} color={colors.onSurfaceVariant} strokeWidth={2} />}
      />
    </SatinListSection>
  );
}
