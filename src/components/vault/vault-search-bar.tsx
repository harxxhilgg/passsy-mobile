import {
  Text as ComposeText,
  FilledTonalIconButton,
  Host,
  IconButton,
  RNHostView,
  TextField,
  type TextFieldRef,
} from "@expo/ui/jetpack-compose";
import { clip, fillMaxWidth, Shapes, size } from "@expo/ui/jetpack-compose/modifiers";
import { Plus, Search, X } from "lucide-react-native";
import { useRef } from "react";
import { View } from "react-native";

import { useAppColors } from "@/hooks/use-app-colors";

interface VaultSearchBarProps {
  value?: string;
  onChangeText: (text: string) => void;
  onPressAdd?: () => void;
}

export function VaultSearchBar({ value = "", onChangeText, onPressAdd }: VaultSearchBarProps) {
  const { isDark, seedColor, colors } = useAppColors();
  const inputRef = useRef<TextFieldRef>(null);

  const handleClear = () => {
    void inputRef.current?.clear();
    onChangeText("");
  };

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
            ref={inputRef}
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
              <ComposeText>Search records...</ComposeText>
            </TextField.Placeholder>

            {value.length > 0 ? (
              <TextField.TrailingIcon>
                <IconButton onClick={handleClear} modifiers={[size(36, 36)]}>
                  <RNHostView matchContents>
                    <X size={18} color={colors.onSurfaceVariant} />
                  </RNHostView>
                </IconButton>
              </TextField.TrailingIcon>
            ) : null}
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
