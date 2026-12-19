import { requireNativeView } from "expo";
import { processColor, type ColorValue, type StyleProp, type ViewStyle } from "react-native";

export interface NativeHistoryItem {
  id: string;
  site: string;
  action: "added" | "updated" | "deleted";
  timeLabel: string;
  faviconUrl: string | null;
}

export interface HistoryListThemeColors {
  background: ColorValue;
  surfaceContainer: ColorValue;
  surfaceContainerHigh: ColorValue;
  surfaceContainerHighest: ColorValue;
  onSurface: ColorValue;
  onSurfaceVariant: ColorValue;
  outlineVariant: ColorValue;
  primary: ColorValue;
  error: ColorValue;
  onError: ColorValue;
  addedBg: ColorValue;
  addedFg: ColorValue;
  updatedBg: ColorValue;
  updatedFg: ColorValue;
  deletedBg: ColorValue;
  deletedFg: ColorValue;
}

interface NativeHistoryListThemeColors {
  background: number;
  surfaceContainer: number;
  surfaceContainerHigh: number;
  surfaceContainerHighest: number;
  onSurface: number;
  onSurfaceVariant: number;
  outlineVariant: number;
  primary: number;
  error: number;
  onError: number;
  addedBg: number;
  addedFg: number;
  updatedBg: number;
  updatedFg: number;
  deletedBg: number;
  deletedFg: number;
}

interface NativeHistoryListViewProps {
  items: NativeHistoryItem[];
  isRefreshing: boolean;
  isSyncing: boolean;
  isFiltered: boolean;
  filterLabel: string | null;
  colors: NativeHistoryListThemeColors;
  onRefresh?: () => void;
  onDelete?: (event: { nativeEvent: { id: string } }) => void;
  onOpenFilter?: () => void;
  style?: StyleProp<ViewStyle>;
}

export interface HistoryListViewProps {
  items: NativeHistoryItem[];
  isRefreshing: boolean;
  isSyncing: boolean;
  isFiltered: boolean;
  filterLabel: string | null;
  colors: HistoryListThemeColors;
  onRefresh?: () => void;
  onDelete?: (id: string) => void;
  onOpenFilter?: () => void;
  style?: StyleProp<ViewStyle>;
}

const NativeHistoryListView = requireNativeView<NativeHistoryListViewProps>("HistoryList");

function toAndroidColor(color: ColorValue): number {
  const processed = processColor(color);
  return typeof processed === "number" ? processed : 0;
}

export function HistoryListView({ colors, onDelete, ...props }: HistoryListViewProps) {
  const nativeColors: NativeHistoryListThemeColors = {
    background: toAndroidColor(colors.background),
    surfaceContainer: toAndroidColor(colors.surfaceContainer),
    surfaceContainerHigh: toAndroidColor(colors.surfaceContainerHigh),
    surfaceContainerHighest: toAndroidColor(colors.surfaceContainerHighest),
    onSurface: toAndroidColor(colors.onSurface),
    onSurfaceVariant: toAndroidColor(colors.onSurfaceVariant),
    outlineVariant: toAndroidColor(colors.outlineVariant),
    primary: toAndroidColor(colors.primary),
    error: toAndroidColor(colors.error),
    onError: toAndroidColor(colors.onError),
    addedBg: toAndroidColor(colors.addedBg),
    addedFg: toAndroidColor(colors.addedFg),
    updatedBg: toAndroidColor(colors.updatedBg),
    updatedFg: toAndroidColor(colors.updatedFg),
    deletedBg: toAndroidColor(colors.deletedBg),
    deletedFg: toAndroidColor(colors.deletedFg),
  };

  return (
    <NativeHistoryListView
      {...props}
      colors={nativeColors}
      onDelete={
        onDelete
          ? (event) => {
              onDelete(event.nativeEvent.id);
            }
          : undefined
      }
    />
  );
}
