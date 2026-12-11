import {
  Text as ComposeText,
  DockedSearchBar,
  FilledTonalIconButton,
  Host,
  RNHostView,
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
          <DockedSearchBar onQueryChange={onChangeText} modifiers={[fillMaxWidth()]}>
            <DockedSearchBar.LeadingIcon>
              <RNHostView matchContents>
                <Search size={18} color={colors.onSurfaceVariant} />
              </RNHostView>
            </DockedSearchBar.LeadingIcon>

            <DockedSearchBar.Placeholder>
              <ComposeText>Search vault...</ComposeText>
            </DockedSearchBar.Placeholder>
          </DockedSearchBar>
        </Host>
      </View>

      <Host matchContents colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <FilledTonalIconButton
          onClick={() => onPressAdd?.()}
          colors={{
            containerColor: colors.surfaceContainer,
            contentColor: colors.onSurface,
          }}
          modifiers={[size(48, 48), clip(Shapes.RoundedCorner(16))]}
        >
          <RNHostView matchContents>
            <Plus size={20} color={colors.onSurface} />
          </RNHostView>
        </FilledTonalIconButton>
      </Host>
    </View>
  );
}
