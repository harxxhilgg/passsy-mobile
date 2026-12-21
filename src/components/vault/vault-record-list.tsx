import {
  Text as ComposeText,
  DropdownMenu,
  DropdownMenuItem,
  IconButton,
  ListItem,
  RNHostView,
  Row,
} from "@expo/ui/jetpack-compose";
import {
  animateContentSize,
  background,
  clickable,
  clip,
  fillMaxWidth,
  height,
  padding,
  Shapes,
  size,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import { MoreVertical, Pencil, Pin, PinOff, Trash2 } from "lucide-react-native";
import { useState } from "react";

import { getGroupedItemShape } from "@/components/ui/settings-section";
import { VaultFavicon } from "@/components/vault/vault-favicon";
import { useAppColors } from "@/hooks/use-app-colors";
import { groupVaultRecords, type VaultRecord, type VaultSiteGroup } from "@/lib/vault";

interface VaultRecordRowProps {
  record: VaultRecord;
  index: number;
  total: number;
  headline?: string;
  containerColor?: string;
  isMenuOpen: boolean;
  onOpenMenu: () => void;
  onDismissMenu: () => void;
  onPress: () => void;
  onTogglePin: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function VaultRecordRow({
  record,
  index,
  total,
  headline,
  containerColor,
  isMenuOpen,
  onOpenMenu,
  onDismissMenu,
  onPress,
  onTogglePin,
  onEdit,
  onDelete,
}: VaultRecordRowProps) {
  const { colors } = useAppColors();
  const subtitle = record.email || record.username;

  return (
    <ListItem
      colors={{ containerColor: containerColor ?? colors.surfaceContainer }}
      modifiers={[
        fillMaxWidth(),
        height(subtitle ? 72 : 64),
        clip(getGroupedItemShape(index, total)),
        animateContentSize(),
        clickable(onPress),
      ]}
    >
      <ListItem.LeadingContent>
        <RNHostView matchContents>
          <VaultFavicon site={record.site} />
        </RNHostView>
      </ListItem.LeadingContent>

      <ListItem.HeadlineContent>
        <Row horizontalArrangement={{ spacedBy: 6 }} verticalAlignment="center">
          <ComposeText style={{ typography: "titleMedium" }} maxLines={1}>
            {headline ?? record.site}
          </ComposeText>

          {record.isPinned ? (
            <RNHostView matchContents>
              <Pin size={13} color={colors.primary} strokeWidth={2.2} />
            </RNHostView>
          ) : null}
        </Row>
      </ListItem.HeadlineContent>

      {subtitle ? (
        <ListItem.SupportingContent>
          <ComposeText
            color={colors.onSurfaceVariant}
            style={{ typography: "bodySmall" }}
            maxLines={1}
          >
            {subtitle}
          </ComposeText>
        </ListItem.SupportingContent>
      ) : null}

      <ListItem.TrailingContent>
        <DropdownMenu
          expanded={isMenuOpen}
          onDismissRequest={onDismissMenu}
          color={colors.surfaceContainerHigh}
          cornerRadius={16}
        >
          <DropdownMenu.Trigger>
            <IconButton onClick={onOpenMenu} modifiers={[size(40, 40)]}>
              <RNHostView matchContents>
                <MoreVertical size={18} color={colors.onSurfaceVariant} />
              </RNHostView>
            </IconButton>
          </DropdownMenu.Trigger>

          <DropdownMenu.Items>
            <DropdownMenuItem
              modifiers={[width(180)]}
              onClick={() => {
                onDismissMenu();
                onTogglePin();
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
              modifiers={[width(180)]}
              onClick={() => {
                onDismissMenu();
                onEdit();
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
              modifiers={[width(180)]}
              elementColors={{
                textColor: colors.error,
                leadingIconColor: colors.error,
              }}
              onClick={() => {
                onDismissMenu();
                onDelete();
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
  );
}

interface VaultRecordListProps {
  records: VaultRecord[];
  onPressRecord: (record: VaultRecord) => void;
  onPressSiteGroup: (group: VaultSiteGroup) => void;
  onTogglePin: (record: VaultRecord) => void;
  onEditRecord: (record: VaultRecord) => void;
  onDeleteRecord: (record: VaultRecord) => void;
}

export function VaultRecordList({
  records,
  onPressRecord,
  onPressSiteGroup,
  onTogglePin,
  onEditRecord,
  onDeleteRecord,
}: VaultRecordListProps) {
  const { colors } = useAppColors();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  if (records.length === 0) {
    return null;
  }

  const { pinned, siteGroups } = groupVaultRecords(records);

  return (
    <>
      {pinned.length > 0 ? (
        <>
          <ComposeText
            color={colors.onSurfaceVariant}
            style={{ typography: "labelSmall", fontWeight: "bold", letterSpacing: 1.4 }}
            modifiers={[padding(4, 2, 4, 6)]}
          >
            PINNED
          </ComposeText>

          {pinned.map((record, index) => (
            <VaultRecordRow
              key={record.id}
              record={record}
              index={index}
              total={pinned.length}
              isMenuOpen={openMenuId === record.id}
              onOpenMenu={() => setOpenMenuId(record.id)}
              onDismissMenu={() => setOpenMenuId(null)}
              onPress={() => onPressRecord(record)}
              onTogglePin={() => onTogglePin(record)}
              onEdit={() => onEditRecord(record)}
              onDelete={() => onDeleteRecord(record)}
            />
          ))}
        </>
      ) : null}

      {pinned.length > 0 && siteGroups.length > 0 ? (
        <ComposeText
          color={colors.onSurfaceVariant}
          style={{ typography: "labelSmall", fontWeight: "bold", letterSpacing: 1.4 }}
          modifiers={[padding(4, 14, 4, 6)]}
        >
          ACCOUNTS
        </ComposeText>
      ) : null}

      {siteGroups.map((group, index) => {
        if (group.records.length === 1) {
          const single = group.records[0];
          return (
            <VaultRecordRow
              key={single.id}
              record={single}
              index={index}
              total={siteGroups.length}
              isMenuOpen={openMenuId === single.id}
              onOpenMenu={() => setOpenMenuId(single.id)}
              onDismissMenu={() => setOpenMenuId(null)}
              onPress={() => onPressRecord(single)}
              onTogglePin={() => onTogglePin(single)}
              onEdit={() => onEditRecord(single)}
              onDelete={() => onDeleteRecord(single)}
            />
          );
        }

        return (
          <ListItem
            key={`group-${group.key}`}
            colors={{ containerColor: colors.surfaceContainer }}
            modifiers={[
              fillMaxWidth(),
              height(72),
              clip(getGroupedItemShape(index, siteGroups.length)),
              animateContentSize(),
              clickable(() => onPressSiteGroup(group)),
            ]}
          >
            <ListItem.LeadingContent>
              <RNHostView matchContents>
                <VaultFavicon site={group.site} />
              </RNHostView>
            </ListItem.LeadingContent>

            <ListItem.HeadlineContent>
              <ComposeText style={{ typography: "titleMedium" }} maxLines={1}>
                {group.site}
              </ComposeText>
            </ListItem.HeadlineContent>

            <ListItem.TrailingContent>
              <Row
                modifiers={[
                  clip(Shapes.Circle),
                  background(colors.surfaceContainerHigh),
                  padding(10, 4, 10, 4),
                ]}
                verticalAlignment="center"
              >
                <ComposeText color={colors.onSurfaceVariant} style={{ typography: "labelSmall" }}>
                  {`${group.records.length} accounts`}
                </ComposeText>
              </Row>
            </ListItem.TrailingContent>
          </ListItem>
        );
      })}
    </>
  );
}
