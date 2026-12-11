import {
  Column,
  Text as ComposeText,
  DropdownMenu,
  DropdownMenuItem,
  Host,
  IconButton,
  ListItem,
  RNHostView,
  Row,
} from "@expo/ui/jetpack-compose";
import { clickable, clip, fillMaxWidth, size } from "@expo/ui/jetpack-compose/modifiers";
import { MoreVertical, Pencil, Pin, PinOff, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { getGroupedItemShape } from "@/components/ui/settings-section";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import type { VaultRecord } from "@/lib/vault";

interface VaultRecordListProps {
  records: VaultRecord[];
  onPressRecord: (record: VaultRecord) => void;
  onTogglePin: (record: VaultRecord) => void;
  onEditRecord: (record: VaultRecord) => void;
  onDeleteRecord: (record: VaultRecord) => void;
}

export function VaultRecordList({
  records,
  onPressRecord,
  onTogglePin,
  onEditRecord,
  onDeleteRecord,
}: VaultRecordListProps) {
  const { isDark, seedColor, colors } = useAppColors();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  if (records.length === 0) {
    return null;
  }

  return (
    <View className="px-4">
      <Host
        matchContents={{ vertical: true }}
        style={{ width: "100%" }}
        colorScheme={isDark ? "dark" : "light"}
        seedColor={seedColor}
      >
        <Column modifiers={[fillMaxWidth()]} verticalArrangement={{ spacedBy: 2 }}>
          {records.map((record, index) => (
            <ListItem
              key={record.id}
              colors={{ containerColor: colors.surfaceContainer }}
              modifiers={[
                fillMaxWidth(),
                clip(getGroupedItemShape(index, records.length)),
                clickable(() => onPressRecord(record)),
              ]}
            >
              <ListItem.LeadingContent>
                <RNHostView matchContents>
                  <VaultFavicon site={record.site} />
                </RNHostView>
              </ListItem.LeadingContent>

              <ListItem.HeadlineContent>
                <Row horizontalArrangement={{ spacedBy: 6 }} verticalAlignment="center">
                  <ComposeText style={{ typography: "titleMedium" }}>{record.site}</ComposeText>

                  {record.isPinned ? (
                    <RNHostView matchContents>
                      <Pin size={14} color={colors.primary} />
                    </RNHostView>
                  ) : null}
                </Row>
              </ListItem.HeadlineContent>

              <ListItem.SupportingContent>
                <ComposeText>••••••••••</ComposeText>
              </ListItem.SupportingContent>

              <ListItem.TrailingContent>
                <DropdownMenu
                  expanded={openMenuId === record.id}
                  onDismissRequest={() => setOpenMenuId(null)}
                  color={colors.surfaceContainerHigh}
                  cornerRadius={16}
                >
                  <DropdownMenu.Trigger>
                    <IconButton onClick={() => setOpenMenuId(record.id)} modifiers={[size(40, 40)]}>
                      <RNHostView matchContents>
                        <MoreVertical size={18} color={colors.onSurfaceVariant} />
                      </RNHostView>
                    </IconButton>
                  </DropdownMenu.Trigger>

                  <DropdownMenu.Items>
                    <DropdownMenuItem
                      onClick={() => {
                        setOpenMenuId(null);
                        onTogglePin(record);
                      }}
                    >
                      <DropdownMenuItem.LeadingIcon>
                        <RNHostView matchContents>
                          {record.isPinned ? (
                            <PinOff size={18} color={colors.onSurfaceVariant} />
                          ) : (
                            <Pin size={18} color={colors.onSurfaceVariant} />
                          )}
                        </RNHostView>
                      </DropdownMenuItem.LeadingIcon>
                      <DropdownMenuItem.Text>
                        <ComposeText>{record.isPinned ? "Unpin" : "Pin"}</ComposeText>
                      </DropdownMenuItem.Text>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => {
                        setOpenMenuId(null);
                        onEditRecord(record);
                      }}
                    >
                      <DropdownMenuItem.LeadingIcon>
                        <RNHostView matchContents>
                          <Pencil size={18} color={colors.onSurfaceVariant} />
                        </RNHostView>
                      </DropdownMenuItem.LeadingIcon>
                      <DropdownMenuItem.Text>
                        <ComposeText>Edit</ComposeText>
                      </DropdownMenuItem.Text>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      elementColors={{
                        textColor: colors.error,
                        leadingIconColor: colors.error,
                      }}
                      onClick={() => {
                        setOpenMenuId(null);
                        onDeleteRecord(record);
                      }}
                    >
                      <DropdownMenuItem.LeadingIcon>
                        <RNHostView matchContents>
                          <Trash2 size={18} color={colors.error} />
                        </RNHostView>
                      </DropdownMenuItem.LeadingIcon>
                      <DropdownMenuItem.Text>
                        <ComposeText color={colors.error}>Delete</ComposeText>
                      </DropdownMenuItem.Text>
                    </DropdownMenuItem>
                  </DropdownMenu.Items>
                </DropdownMenu>
              </ListItem.TrailingContent>
            </ListItem>
          ))}
        </Column>
      </Host>
    </View>
  );
}
