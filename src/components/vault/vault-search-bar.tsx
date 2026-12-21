import { Plus } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { NativeDockedSearchBar } from "../../../modules/satin-ui";
import { SatinIconButton } from "@/components/ui/satin-icon-button";
import { useAppColors } from "@/hooks/use-app-colors";

interface VaultSearchBarProps {
  value?: string;
  onChangeText: (text: string) => void;
  onPressAdd?: () => void;
}

export function VaultSearchBar({ onChangeText, onPressAdd }: VaultSearchBarProps) {
  const { isDark, monetActive, colors } = useAppColors();

  return (
    <View style={styles.row}>
      <View style={styles.searchFlex}>
        <NativeDockedSearchBar
          placeholder="Search records..."
          isDark={isDark}
          useDynamic={monetActive}
          style={styles.searchBar}
          onQueryChange={(event) => onChangeText(event.nativeEvent.query)}
        />
      </View>

      <SatinIconButton
        size={52}
        borderRadius={999}
        onPress={() => onPressAdd?.()}
        accessibilityLabel="Add new record"
      >
        <Plus size={22} color={colors.onSurface} strokeWidth={2} />
      </SatinIconButton>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
  },
  searchFlex: {
    flex: 1,
  },
  searchBar: {
    width: "100%",
    height: 56,
  },
});
