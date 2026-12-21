import { requireNativeView } from "expo";
import type { ComponentType } from "react";
import type { StyleProp, ViewStyle } from "react-native";

export interface NativeVaultItem {
  id: string;
  site: string;
  subtitle: string;
  isPinned: boolean;
  isGroup: boolean;
  count: number;
  faviconUrl: string | null;
}

export interface NativeDockedSearchBarProps {
  placeholder?: string;
  isDark: boolean;
  useDynamic: boolean;
  style?: StyleProp<ViewStyle>;
  onQueryChange?: (event: { nativeEvent: { query: string } }) => void;
}

export interface NativeSatinButtonProps {
  label: string;
  isDark: boolean;
  useDynamic: boolean;
  isDestructive?: boolean;
  isLoading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}

export interface NativeSatinSwitchProps {
  checked: boolean;
  disabled?: boolean;
  isDark: boolean;
  useDynamic: boolean;
  style?: StyleProp<ViewStyle>;
  onValueChange?: (event: { nativeEvent: { value: boolean } }) => void;
}

export interface NativeVaultListProps {
  items: NativeVaultItem[];
  isRefreshing: boolean;
  isDark: boolean;
  useDynamic: boolean;
  style?: StyleProp<ViewStyle>;
  onRefresh?: () => void;
  onPressRecord?: (event: { nativeEvent: { id: string } }) => void;
  onPressGroup?: (event: { nativeEvent: { key: string } }) => void;
  onTogglePin?: (event: { nativeEvent: { id: string } }) => void;
  onEdit?: (event: { nativeEvent: { id: string } }) => void;
  onDelete?: (event: { nativeEvent: { id: string } }) => void;
}

export const NativeDockedSearchBar = requireNativeView(
  "SatinUi",
  "SatinDockedSearchBarView",
) as ComponentType<NativeDockedSearchBarProps>;

export const NativeSatinButton = requireNativeView(
  "SatinUi",
  "SatinButtonView",
) as ComponentType<NativeSatinButtonProps>;

export const NativeSatinSwitch = requireNativeView(
  "SatinUi",
  "SatinSwitchView",
) as ComponentType<NativeSatinSwitchProps>;

export const NativeVaultList = requireNativeView(
  "SatinUi",
  "VaultListView",
) as ComponentType<NativeVaultListProps>;
