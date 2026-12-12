import {
  Text as ComposeText,
  FilledTonalIconButton,
  Host,
  RNHostView,
  TextField,
} from "@expo/ui/jetpack-compose";
import { clip, fillMaxWidth, Shapes, size } from "@expo/ui/jetpack-compose/modifiers";
import { Plus, Search } from "lucide-react-native";
import { View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";

interface VaultSearchBarProps {
  onChangeText: (text: string) => void;
  onPressAdd?: () => void;
}

export function VaultSearchBar({ onChangeText, onPressAdd }: VaultSearchBarProps) {
  const { isDark, seedColor, colors } = useAppColors();

  return (
    <View className="flex-row items-center gap-2.5 px-4">
      <View className="flex-1">
        <Host
          matchContents={{ vertical: true }}
          style={{ width: "100%" }}
          colorScheme={isDark ? "dark" : "light"}
          seedColor={seedColor}
        >
          <TextField
            singleLine
            modifiers={[fillMaxWidth(), clip(Shapes.Circle)]}
            colors={{
              focusedContainerColor: colors.surfaceContainer,
              unfocusedContainerColor: colors.surfaceContainer,
              focusedIndicatorColor: "transparent",
              unfocusedIndicatorColor: "transparent",
              focusedTextColor: colors.onSurface,
              unfocusedTextColor: colors.onSurface,
              focusedPlaceholderColor: colors.onSurfaceVariant,
              unfocusedPlaceholderColor: colors.onSurfaceVariant,
              cursorColor: colors.primary,
            }}
            onValueChange={onChangeText}
          >
            <TextField.LeadingIcon>
              <RNHostView matchContents>
                <Search size={18} color={colors.onSurfaceVariant} />
              </RNHostView>
            </TextField.LeadingIcon>

            <TextField.Placeholder>
              <ComposeText>Search vault...</ComposeText>
            </TextField.Placeholder>
          </TextField>
        </Host>
      </View>

      <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <FilledTonalIconButton
          onClick={() => onPressAdd?.()}
          colors={{
            containerColor: colors.surfaceContainer,
            contentColor: colors.onSurface,
          }}
          modifiers={[size(56, 56), clip(Shapes.Circle)]}
        >
          <RNHostView matchContents>
            <Plus size={22} color={colors.onSurface} />
          </RNHostView>
        </FilledTonalIconButton>
      </Host>
    </View>
  );
}
