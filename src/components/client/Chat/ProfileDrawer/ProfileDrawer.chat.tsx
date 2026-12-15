import { useEffect, useState } from "react";
import Box from "@mui/material/Box";

import type { ConversationUserInfo } from "../../../../types/chat/chat.conversation.type";
import { customScrollbarSx } from "../../../../utils/CustomScroll";
import { useProfileDrawer } from "../../../../hooks/client/Chat/ProfileDrawer/ProfileDrawer.hook";
import useDownloadFile from "../../../../helpers/client/downloadFile.helper";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { ProfileHeader, ProfileTopBar } from "./sub-components/ProfileHeader";
import { ProfileTabs } from "./sub-components/ProfileTabs";
import { ProfileDialogs } from "./sub-components/ProfileDialogs";
import { ReportModal } from "../Dialog/ReportModal";
import { ConfirmRemoveFriendModal } from "../../SidePanelLayouts/Contact/ContactActionPopover/ModalConfirmRemove";
import ContactApi from "../../../../api/client/Contact.api";
import { updateContactRelation, updateInvitationId } from "../../../../redux/client/chat.redux";

type ProfileDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  userData: ConversationUserInfo | null;
  onOpenBackgroundPicker?: () => void;
};

export function ProfileDrawer({ isOpen, onClose, onOpenBackgroundPicker }: ProfileDrawerProps) {
  const { ui, handlers, data } = useProfileDrawer();
  const { onHandleDownloadFile } = useDownloadFile();

  const dispatch = useDispatch<AppDispatch>();
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isRemoveFriendModalOpen, setIsRemoveFriendModalOpen] = useState(false);

  const contactRelation = useSelector((state: RootState) => state.chat.contactRelation);
  const isFriend = Boolean(ui.userData?.userId && contactRelation === "none");

  const handleConfirmRemoveFriend = async () => {
    try {
      if (!ui.userData?.userId) return false;
      const res = await ContactApi.onRemoveContact(ui.userData.userId);
      if (res.status === 200 || res.status === 201) {
        dispatch(
          updateContactRelation({
            userId: ui.userData.userId,
            relation: "add",
          })
        );
        dispatch(
          updateInvitationId({
            userId: ui.userData.userId,
            invitationId: null,
          })
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to remove friend:", error);
      return false;
    }
  };

  const isBlocked = useSelector((state: RootState) =>
    Boolean(
      ui.userData?.userId &&
        state.block.blockStatusMap[ui.userData?.userId]?.isBlockedByMe === true
    )
  );
  const isMeBlocked = useSelector((state: RootState) =>
    Boolean(
      ui.userData?.userId &&
        state.block.blockStatusMap[ui.userData?.userId]?.isBlockedMe === true
    )
  );

  useEffect(() => {
    if (isOpen) {
      handlers.handleTabChange(ui.activeTab);
    }
  }, [isOpen]);

  return (
    <Box
      sx={{
        width: isOpen ? { xs: "100%", sm: 330, md: 360 } : 0,
        opacity: isOpen ? 1 : 0,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: { xs: "#ffffff", md: "rgba(255, 255, 255, 0.72)" },
        backdropFilter: "blur(30px) saturate(190%)",
        webkitBackdropFilter: "blur(30px) saturate(190%)",
        borderLeft: isOpen
          ? "1px solid rgba(255, 255, 255, 0.45)"
          : "0px solid transparent",
        position: { xs: "absolute", md: "relative" },
        right: { xs: 0, md: "auto" },
        top: { xs: 0, md: "auto" },
        zIndex: 50,
        boxShadow: isOpen ? "-15px 0 45px rgba(15, 23, 42, 0.08)" : "none",
        transition: "all 0.45s cubic-bezier(0.25, 1, 0.5, 1)",
        overflow: "hidden",
      }}
    >
      {/* Top Title Bar */}
      <ProfileTopBar onClose={onClose} />

      {/* Main Content Area (User Info & Shared Media/Files Tabs) */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          px: 2.5,
          py: 2,
          display: "flex",
          flexDirection: "column",
          gap: 2.5,
          ...customScrollbarSx,
        }}
      >
        <ProfileHeader
          userData={ui.userData}
          displayName={ui.displayName}
          isEditingNickname={ui.isEditingNickname}
          nicknameInput={ui.nicknameInput}
          isBlocked={isBlocked}
          isMeBlocked={isMeBlocked}
          onOpenAvatarPreview={() => handlers.setIsAvatarPreviewOpen(true)}
          onSetIsEditingNickname={handlers.setIsEditingNickname}
          onSetNicknameInput={handlers.setNicknameInput}
          onUpdateNickName={handlers.onUpdateNickName}
          onOpenDeleteDialog={() => handlers.setIsDeleteDialogOpen(true)}
          targetLanguage={data.targetLanguage}
          onSelectLanguage={handlers.onSelectLanguage}
          onOpenReportModal={() => setIsReportModalOpen(true)}
          isFriend={isFriend}
          onOpenRemoveFriendModal={() => setIsRemoveFriendModalOpen(true)}
          onOpenBackgroundPicker={
            onOpenBackgroundPicker
              ? () => {
                  onClose();
                  onOpenBackgroundPicker();
                }
              : undefined
          }
        />

        {/* Shared Media & Files Segment */}
        <ProfileTabs
          activeTab={ui.activeTab}
          isLoading={ui.isLoadingTabs}
          shareMedia={data.shareMedia}
          shareFiles={data.shareFiles}
          shareLinks={data.shareLinks}
          onTabChange={handlers.handleTabChange}
          onSelectMedia={handlers.setSelectedMedia}
          onDownloadFile={onHandleDownloadFile}
          formatFileSize={handlers.formatFileSize}
        />
      </Box>

      {/* All Preview & Delete Dialogs */}
      <ProfileDialogs
        isAvatarPreviewOpen={ui.isAvatarPreviewOpen}
        userData={ui.userData}
        displayName={ui.displayName}
        selectedMedia={data.selectedMedia}
        shareMedia={data.shareMedia}
        isDeleteDialogOpen={ui.isDeleteDialogOpen}
        isLoadingDelete={ui.isLoadingDelete}
        onCloseAvatarPreview={() => handlers.setIsAvatarPreviewOpen(false)}
        onCloseSelectedMedia={() => handlers.setSelectedMedia(undefined)}
        onSelectMedia={handlers.setSelectedMedia}
        onCloseDeleteDialog={() => handlers.setIsDeleteDialogOpen(false)}
        onConfirmDeleteConversation={handlers.onHandleDeleteConversation}
        onDownloadFile={onHandleDownloadFile}
      />

      {/* Remove Friend Confirm Modal */}
      <ConfirmRemoveFriendModal
        open={isRemoveFriendModalOpen}
        onClose={() => setIsRemoveFriendModalOpen(false)}
        onConfirm={handleConfirmRemoveFriend}
        selectedContact={
          ui.userData
            ? {
                userId: ui.userData.userId ?? "",
                fullname: ui.userData.fullname ?? "",
                nickname: ui.userData.nickname ?? undefined,
                avatar: ui.userData.avatar ?? "",
              }
            : null
        }
      />

      {/* Report Account Modal */}
      {(isReportModalOpen) && (
        <ReportModal
        open={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        targetType="account"
        targetUser={
          ui.userData
            ? {
                userId: ui.userData.userId ?? "",
                fullname: ui.userData.fullname ?? "",
                username:
                  ui.userData.nickname ||
                  ui.userData.fullname.toLowerCase().replace(/\s+/g, "_"),
                avatar: ui.userData.avatar ?? "",
                isOnline: ui.userData.isOnline ?? "",
                lastSeen: ui.userData.lastSeenAt ?? "",
              }
            : undefined
        }
        />
      )}
    </Box>
  );
}
  