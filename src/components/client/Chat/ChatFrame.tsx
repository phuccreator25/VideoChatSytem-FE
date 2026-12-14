import { Suspense, lazy } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import DoNotDisturbOnRoundedIcon from "@mui/icons-material/DoNotDisturbOnRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";

import { customScrollbarSx } from "../../../utils/CustomScroll";
import { COLORS } from "../../../utils/Colors";
import { Header } from "./Header/header.chat";
import { MessageItem } from "./Messages/MessgesItem.chat";
import { InputBar } from "./InputBar/InputBar.chat";
import { useChatFrame } from "../../../hooks/client/Chat/chat.hook";
import { ContactRelationBar } from "./ContactRelationBar/ContactRelationBar.chat";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import type { RootState } from "../../../redux/store";
import { TypingIndicator } from "./TypingIndicator/TypingIndicator.chat";
import { PinnedMessageStrip } from "./PinnedMessageStrip/pinnedMessageStrip.chat";
import { MessageItemSkeleton } from "../Sketon/SkeletonLoading.chat";
import { SelectionActionBar } from "./Messages/SelectionActionBar.chat";
import { MessageSelectionContext } from "../../../hooks/client/Chat/sub-hooks/useMessageSelection";
import { getBackgroundPreviewStyle } from "../../../data/backgroundPreview.helper";

const SearchDrawer = lazy(() =>
  import("./SearchDrawer/SearchDrawer.chat").then((m) => ({
    default: m.SearchDrawer,
  }))
);
const ProfileDrawer = lazy(() =>
  import("./ProfileDrawer/ProfileDrawer.chat").then((m) => ({
    default: m.ProfileDrawer,
  }))
);
const PopoverShare = lazy(() =>
  import("./Messages/PopoverShare.chat").then((m) => ({
    default: m.PopoverShare,
  }))
);
const ChatBackgroundPicker = lazy(() =>
  import("./BackgroundPicker/ChatBackgroundPicker.chat").then((m) => ({
    default: m.ChatBackgroundPicker,
  }))
);

export default function ChatFrame() {
  const {
    ui,
    data,
    handler,
    ref: { messagesEndRef, messagesContainerRef },
  } = useChatFrame();

  const { conversationId } = useParams()
  const userData = useSelector((state: RootState) => state.chat.userData)
  const isBlocked = useSelector((state: RootState) => Boolean(userData?.userId && state.block.blockStatusMap[userData?.userId]?.isBlockedByMe === true))
  const isBlockedMe = useSelector((state: RootState) => Boolean(userData?.userId && state.block.blockStatusMap[userData?.userId]?.isBlockedMe === true))

  const isTyping = useSelector(
    (state: RootState) => {
      if (!conversationId) return false;

      return (
        state.chat.typingByConversation[conversationId] ??
        false
      );
    },
  );

  const activeBackground = ui.background.activeBackground;

  if (!data.conversationId) {
    return (
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          height: "100%",
          borderRadius: { xs: 0, sm: 5 },
          bgcolor: "#f8fafc",
          border: { xs: "none", sm: "1px solid rgba(148, 163, 184, 0.22)" },
          boxShadow: "0 18px 45px rgba(15, 23, 42, 0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 0,
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(79,70,229,0.1), transparent 40%), radial-gradient(circle at 80% 80%, rgba(14,165,233,0.12), transparent 38%)",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <Typography
            sx={{ fontSize: 22, fontWeight: 700, color: COLORS.title, mb: 1 }}
          >
            Select a conversation
          </Typography>
          <Typography sx={{ fontSize: 15, color: COLORS.textMuted }}>
            Select a contact or conversation to start messaging
          </Typography>
        </Box>
      </Paper>
    );
  }
  return (
    <MessageSelectionContext.Provider value={ui.selection.selectionContextValue}>
    <Paper
      elevation={0}
      onDragOver={handler.handleDragOver} // bắt sự kiện kéo thả file
      onDragLeave={handler.handleDragLeave}
      onDrop={handler.handleDrop}
      sx={{
        width: "100%",
        height: "100%",
        borderRadius: { xs: 0, sm: 5 },
        overflow: "hidden",
        isolation: "isolate",
        transform: "translateZ(0)",
        WebkitMaskImage: "-webkit-radial-gradient(white, black)",
        bgcolor: "#eef3fb",
        border: { xs: "none", sm: "1px solid rgba(148, 163, 184, 0.24)" },
        boxShadow: "0 20px 48px rgba(15, 23, 42, 0.14)",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        position: "relative",
        textAlign: "left",
        "& > *": {
          position: "relative",
          zIndex: 1,
        },
      }}
    >
      <Header
        userData={data.userData}
        onSearchMessage={handler.handleSearchMessage}
        onOpenProfileDrawer={handler.openProfileDrawer}
      />

      <Box
        sx={{
          display: "flex",
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          width: "100%",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            width: "100%",
            position: "relative",
            bgcolor: "#eef3fb",
            ...(activeBackground
              ? getBackgroundPreviewStyle(activeBackground.type, activeBackground.value)
              : {}),
            transition: "background 0.25s ease",
            "&::before": {
              content: '""',
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background: activeBackground
                ? activeBackground.type === "image"
                  ? "rgba(255, 255, 255, 0.14)"
                  : "transparent"
                : "radial-gradient(circle at 15% 12%, rgba(99,102,241,0.16), transparent 34%), radial-gradient(circle at 88% 92%, rgba(56,189,248,0.14), transparent 35%)",
            },
            "& > *": {
              position: "relative",
              zIndex: 1,
            },
          }}
        >
          <PinnedMessageStrip
            pinnedMessages={data.pinMessages}
            otherUser={data.userData}
            onUnpin={handler.onUnPin}
            onNavigate={handler.navigateToMessage}
          />

          <ContactRelationBar
            status={data.relationStatus}
            displayName={data.userData?.nickname || data.userData?.fullname}
            addContactModalOpen={ui.openAddContactModal}
            addContactMessage={ui.invitationMessage}
            addContactSubmitting={ui.addContactSubmitting}
            onAddContact={handler.onAddContact}
            onCloseAddContactModal={handler.onCloseAddContactModal}
            onChangeAddContactMessage={handler.onChangeAddContactMessage}
            onSubmitAddContact={handler.onSubmitAddContact}
            onAccept={handler.onAcceptInvitation}
            onDecline={handler.onDeclineInvitation}
            onCancel={handler.onCancelInvitation}
            loadingAction={ui.loadingAction}
          />

          <Box
            sx={{
              position: "relative",
              flex: 1,
              minHeight: 0,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              ref={messagesContainerRef}
              onScroll={handler.handleScroll}
              sx={{
                flex: 1,
                minHeight: 0,
                minWidth: 0,
                overflowY: "auto",
                overflowX: "hidden",
                px: { xs: 2, sm: 3, md: 3.5 },
                py: 3,
                ...customScrollbarSx,
              }}
            >
            <Stack spacing={3} sx={{ minWidth: 0, width: "100%" }}>
              {ui.isMessagesLoading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <Box key={`sk-${idx}`} sx={{ width: "100%", p: 0.5 }}>
                    <MessageItemSkeleton isLeft={idx % 2 === 0} />
                  </Box>
                ))
              ) : (
                ui.normalizedMessages.map(
                  ({ msg, isLeft, displayName, avatar }) => (
                    <Box
                      key={msg.id}
                      id={`msg-${msg.id}`}
                      sx={{
                        width: "100%",
                        borderRadius: 3.5,
                        p: 0.5,
                        transition: "all 0.3s ease",
                        "@keyframes search-highlight-flash": {
                          "0%": {
                            backgroundColor: "rgba(79, 70, 229, 0.25)",
                            boxShadow: "0 0 16px rgba(79, 70, 229, 0.28)",
                          },
                          "30%": {
                            backgroundColor: "rgba(79, 70, 229, 0.18)",
                            boxShadow: "0 0 10px rgba(79, 70, 229, 0.15)",
                          },
                          "100%": {
                            backgroundColor: "transparent",
                            boxShadow: "none",
                          },
                        },
                        animation:
                          data.highlightedMessageId === msg.id
                            ? "search-highlight-flash 2.2s cubic-bezier(0.25, 1, 0.5, 1)"
                            : "none",
                      }}
                    >
                      <MessageItem
                        msg={msg}
                        isLeft={isLeft}
                        displayName={displayName}
                        avatar={avatar}
                        setMessageReplyed={handler.setMessageReplyed}
                        onReact={handler.handleEmotion}
                        onUnReact={handler.handleUnReactEmotionMessage}
                        onHandleShare={handler.onHandleShare}
                        onResend={handler.handleResend}
                        onGoToMessage={handler.navigateToMessage}
                        onReCall={handler.handleReCall}
                        onCancelUpload={handler.handleCancelUpload}
                        onTranslate={handler.handleTranslateMessage}
                        targetLanguage={data.targetLanguage}
                        isSelectionMode={ui.selection.isSelectionMode}
                        isSelected={ui.selection.selectedIds.includes(msg.id)}
                        onToggleSelect={handler.selection.toggleSelection}
                      />
                    </Box>
                  ),
                )
              )}

              {isTyping && <TypingIndicator
                avatar={data.userData?.avatar}
                displayName={data.userData?.nickname ?? data.userData?.fullname}
              />}

              <Box ref={messagesEndRef} />
            </Stack>
          </Box>

          {ui.showScrollToBottom && (
            <Tooltip title="Scroll to latest message" arrow placement="left">
              <IconButton
                aria-label="Scroll to latest message"
                onClick={() => handler.scrollToBottom("smooth")}
                sx={{
                  position: "absolute",
                  right: { xs: 14, sm: 22 },
                  bottom: 14,
                  zIndex: 15,
                  width: 38,
                  height: 38,
                  bgcolor: "rgba(255, 255, 255, 0.92)",
                  backdropFilter: "blur(10px)",
                  color: COLORS.primary,
                  border: "1px solid rgba(148, 163, 184, 0.28)",
                  boxShadow: "0 8px 22px rgba(15, 23, 42, 0.16)",
                  transition: "transform 180ms ease, background-color 180ms ease",
                  "&:hover": {
                    bgcolor: "#FFFFFF",
                    transform: "translateY(-2px)",
                  },
                }}
              >
                <KeyboardArrowDownRoundedIcon />
              </IconButton>
            </Tooltip>
          )}
          </Box>

          {ui.background.isBgPickerOpen && (
            <Suspense fallback={null}>
              <ChatBackgroundPicker
              presets={data.background.presets}
              systemImages={data.background.systemImages}
              uploadedBackgrounds={data.background.uploadedBackgrounds}
              draftBackground={ui.background.draftBackground}
              isSubmitting={ui.background.isSubmitting}
              isUploading={ui.background.isUploading}
              deletingBgId={ui.background.deletingBgId}
              onSelectDraft={handler.background.setDraftBackground}
              onUploadFile={handler.background.uploadBackgroundFile}
              onDeleteUploaded={handler.background.deleteUploadedBackground}
              onApply={handler.background.applyBackground}
              onCancel={handler.background.cancelBackgroundPicker}
            />
            </Suspense>
          )}

          {ui.selection.isSelectionMode && (
            <SelectionActionBar
              selectedCount={ui.selection.selectedIds.length}
              canCopy={ui.selection.canCopy}
              canShare={ui.selection.canShare}
              canRevoke={ui.selection.canRevoke}
              isSubmitting={ui.selection.isSubmitting}
              onCopy={handler.selection.handleCopySelected}
              onShare={() => handler.selection.setIsShareModalOpen(true)}
              onRevoke={handler.selection.handleRevokeSelected}
              onDelete={handler.selection.handleDeleteSelected}
              onCancel={handler.selection.cancelSelection}
            />
          )}

          {isBlocked ? (
            <Box
              sx={{
                px: 3,
                py: 2.25,
                background: "linear-gradient(135deg, rgba(248, 249, 254, 0.95) 0%, rgba(243, 240, 255, 0.98) 100%)",
                backdropFilter: "blur(12px)",
                borderTop: "1px solid rgba(124, 58, 237, 0.14)",
                boxShadow: "0 -6px 24px rgba(124, 58, 237, 0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                transition: "all 0.3s ease",
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "14px",
                  display: "grid",
                  placeItems: "center",
                  background: "linear-gradient(135deg, rgba(124, 58, 237, 0.12) 0%, rgba(109, 40, 217, 0.2) 100%)",
                  color: "#7c3aed",
                  boxShadow: "0 4px 14px rgba(124, 58, 237, 0.18)",
                  flexShrink: 0,
                }}
              >
                <BlockRoundedIcon sx={{ fontSize: 22 }} />
              </Box>
              <Box sx={{ textAlign: "left" }}>
                <Typography
                  sx={{
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: "#1e293b",
                    lineHeight: 1.3,
                    letterSpacing: "-0.01em",
                  }}
                >
                  You have blocked this user.
                </Typography>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "#64748b",
                    mt: 0.25,
                  }}
                >
                  You cannot send or receive messages unless you unblock.
                </Typography>
              </Box>
            </Box>
          ) : isBlockedMe ? (
            <Box
              sx={{
                px: 3,
                py: 2.25,
                background: "linear-gradient(135deg, rgba(254, 242, 242, 0.95) 0%, rgba(255, 241, 242, 0.98) 100%)",
                backdropFilter: "blur(12px)",
                borderTop: "1px solid rgba(239, 68, 68, 0.15)",
                boxShadow: "0 -6px 24px rgba(239, 68, 68, 0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                transition: "all 0.3s ease",
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "14px",
                  display: "grid",
                  placeItems: "center",
                  background: "linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(220, 38, 38, 0.2) 100%)",
                  color: "#ef4444",
                  boxShadow: "0 4px 14px rgba(239, 68, 68, 0.18)",
                  flexShrink: 0,
                }}
              >
                <DoNotDisturbOnRoundedIcon sx={{ fontSize: 22 }} />
              </Box>
              <Box sx={{ textAlign: "left" }}>
                <Typography
                  sx={{
                    fontSize: 14.5,
                    fontWeight: 700,
                    color: "#991b1b",
                    lineHeight: 1.3,
                    letterSpacing: "-0.01em",
                  }}
                >
                  Cannot send messages
                </Typography>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "#b91c1c",
                    opacity: 0.85,
                    mt: 0.25,
                  }}
                >
                  This user cannot receive messages from you.
                </Typography>
              </Box>
            </Box>
          ) : (
            <InputBar
            value={data.inputText}
            onChange={handler.setInputText}
            onSend={handler.handleSend}
            onChangeFile={handler.onChangeFile}
            onAddFiles={handler.handleDropFiles}
            files={ui.files}
            onRemoveFile={handler.onRemoveFile}
            onApplyEmoji={handler.onApplyEmoji}
            onSelectGif={handler.onSelectGif}
            selectedGif={data.selectedGif}
            onRemoveGif={handler.onRemoveGif}
            messageReplyed={data.messageReplyed}
            onRemoveReply={() => handler.setMessageReplyed(null)}
            voiceUi={ui.voiceUi}
            voiceData={data.voiceData}
            voiceHandler={handler.voiceHandler}
            linkPreview={ui.linkPreview}
            isLoadingLinkPreview={ui.isLoadingLinkPreview}
            onRemoveLinkPreview={() => {
              handler.setLinkPreview(null);
            }}
          />
          )}
        </Box>

        {ui.isSearchDrawerOpen && (
          <Suspense fallback={null}>
            <SearchDrawer
              isOpen={ui.isSearchDrawerOpen}
              onClose={handler.closeSearchDrawer}
              results={data.messagesSearch}
              keyword={data.searchKeyword}
              currentIndex={data.currentSearchIndex}
              onNavigate={handler.navigateToSearchResult}
              otherUser={data.userData}
              currentUserId={data.currentUserId}
            />
          </Suspense>
        )}

        {ui.isProfileDrawerOpen && (
          <Suspense fallback={null}>
            <ProfileDrawer
              isOpen={ui.isProfileDrawerOpen}
              onClose={handler.closeProfileDrawer}
              userData={data.userData}
              onOpenBackgroundPicker={handler.background.openBackgroundPicker}
            />
          </Suspense>
        )}

        {ui.selection.isShareModalOpen && (
          <Suspense fallback={null}>
            <PopoverShare
              open={ui.selection.isShareModalOpen}
              onClose={() => handler.selection.setIsShareModalOpen(false)}
              message={ui.selection.selectedMessages[0] ?? null}
              messages={ui.selection.selectedMessages}
              onShare={handler.onHandleShare}
              onShareMultiple={handler.selection.handleShareSelected}
            />
          </Suspense>
        )}
      </Box>

      {ui.isDraggingOver && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 999,
            backgroundColor: "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(4px)",
            border: "3px dashed #4f46e5",
            borderRadius: 5,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            animation: "fadeIn 0.2s ease-in-out",
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 64, color: "#4f46e5", mb: 1 }} />
          <Typography sx={{ fontSize: 18, fontWeight: 700, color: "#1e293b" }}>
            Drop files to upload
          </Typography>
        </Box>
      )}
    </Paper>
    </MessageSelectionContext.Provider>
  );
}
