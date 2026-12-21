import { Column, Text as ComposeText, Host, ModalBottomSheet } from "@expo/ui/jetpack-compose";
import { fillMaxWidth, padding, verticalScroll } from "@expo/ui/jetpack-compose/modifiers";
import { useState } from "react";
import { View } from "react-native";

import { VaultRecordRow } from "@/components/vault/vault-record-list";
import { useAppColors } from "@/hooks/use-app-colors";
import type { VaultRecord, VaultSiteGroup } from "@/lib/vault";

interface SiteAccountsSheetProps {
  group: VaultSiteGroup | null;
  onDismiss: () => void;
  onPressRecord: (record: VaultRecord) => void;
  onTogglePin: (record: VaultRecord) => void;
  onEditRecord: (record: VaultRecord) => void;
  onDeleteRecord: (record: VaultRecord) => void;
}

export function SiteAccountsSheet({
  group,
  onDismiss,
  onPressRecord,
  onTogglePin,
  onEditRecord,
  onDeleteRecord,
}: SiteAccountsSheetProps) {
  const { isDark, seedColor, colors } = useAppColors();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  if (!group || group.records.length === 0) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", width: 0, height: 0 }}>
      <Host colorScheme={isDark ? "dark" : "light"} seedColor={seedColor}>
        <ModalBottomSheet
          onDismissRequest={() => {
            setOpenMenuId(null);
            onDismiss();
          }}
          skipPartiallyExpanded
          containerColor={colors.surfaceContainer}
          contentColor={colors.onSurface}
        >
          <Column
            modifiers={[fillMaxWidth(), verticalScroll(), padding(16, 4, 16, 36)]}
            verticalArrangement={{ spacedBy: 14 }}
          >
            <ComposeText
              color={colors.onSurface}
              style={{ typography: "titleLarge", fontWeight: "bold" }}
              modifiers={[padding(4, 0, 4, 0)]}
            >
              {`Accounts for ${group.site}`}
            </ComposeText>

            <Column verticalArrangement={{ spacedBy: 3 }} modifiers={[fillMaxWidth()]}>
              {group.records.map((record, index) => (
                <VaultRecordRow
                  key={record.id}
                  record={record}
                  index={index}
                  total={group.records.length}
                  headline={record.email || record.username || record.site}
                  containerColor={colors.surfaceContainerHigh}
                  isMenuOpen={openMenuId === record.id}
                  onOpenMenu={() => setOpenMenuId(record.id)}
                  onDismissMenu={() => setOpenMenuId(null)}
                  onPress={() => {
                    setOpenMenuId(null);
                    onDismiss();
                    onPressRecord(record);
                  }}
                  onTogglePin={() => onTogglePin(record)}
                  onEdit={() => {
                    setOpenMenuId(null);
                    onDismiss();
                    onEditRecord(record);
                  }}
                  onDelete={() => {
                    setOpenMenuId(null);
                    onDismiss();
                    onDeleteRecord(record);
                  }}
                />
              ))}
            </Column>
          </Column>
        </ModalBottomSheet>
      </Host>
    </View>
  );
}
