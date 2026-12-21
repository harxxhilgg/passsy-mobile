import * as Haptics from "expo-haptics";

import { NativeSatinSwitch } from "../../../modules/satin-ui";
import { useAppColors } from "@/hooks/use-app-colors";

interface SatinSwitchProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function SatinSwitch({ value, onValueChange, disabled = false }: SatinSwitchProps) {
  const { isDark, monetActive } = useAppColors();

  return (
    <NativeSatinSwitch
      checked={value}
      disabled={disabled}
      isDark={isDark}
      useDynamic={monetActive}
      style={{ width: 52, height: 30 }}
      onValueChange={(event) => {
        if (disabled) return;
        void Haptics.selectionAsync();
        onValueChange(event.nativeEvent.value);
      }}
    />
  );
}
