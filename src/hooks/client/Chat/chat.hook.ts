import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { MessageType } from "../../../types/chat/chat.model.type";
import { type AppDispatch, type RootState } from "../../../redux/store";
import ConversationsAPI from "../../../api/client/Conversation.api";
import { emitConversationRead } from "../../../socket/client/message.socket";
import ChatAPI from "../../../api/client/Chat.api";
import { setUserData, updateContactRelation } from "../../../redux/client/chat.redux";
import {
  onDeletePinMessageConversation,
  setAllPinnedMessagesByConversation,
  setConversationBackground,
  setTargetLanguageByConversation,
} from "../../../redux/client/conversation.redux";
import { openCallModal } from "../../../redux/client/call.redux";
import { useVoiceChat } from "../Voice/voiceChat.hook";
import { enqueueSnackbar } from "notistack";

import { useContactAction } from "./sub-hooks/useContactAction";
import { useSendMessage } from "./sub-hooks/useSendMessage";
import { useMessageSearch } from "./sub-hooks/useMessageSearch";
import { useChatMessageSocket } from "./sub-hooks/useChatMessageSocket";
import { setBlockStatus } from "../../../redux/client/block.redux";
import { useTranslationMessage } from "./sub-hooks/useTranslateMessage";
import { useMessageSelection } from "./sub-hooks/useMessageSelection";
import { useChatBackground } from "./sub-hooks/useChatBackground";
import type { pinMessages } from "../../../types/chat/chat.conversation.type";

const EMPTY_PINNED_MESSAGES: pinMessages[] = [];

export function useChatFrame() {
  const { conversationId } = useParams();
  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const userData = useSelector((state: RootState) => state.chat.userData);

  const currentUserDisplayName =
    currentUser?.fullname || currentUser?.username || "You";
  const currentUserAvatar = currentUser?.avatar || "";
  const currentUserId = currentUser?._id || "";

  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);

  // SCROLL TO BOTTOM
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldScrollInitialRef = useRef(true);
  const isNearBottomRef = useRef(true);
  const prevLastMessageIdRef = useRef<string | null>(null);

  const dispatch = useDispatch<AppDispatch>();

  const targetLanguage = useSelector((state: RootState) =>
    conversationId ? state.conversation.targetLanguageByConversation[conversationId] || "en" : "en"
  );

  const pinMessages = useSelector((state: RootState) => {
    if (!conversationId) return EMPTY_PINNED_MESSAGES;

    return (
      state.conversation.pinnedMessageIdsByConversation[conversationId] ||
      EMPTY_PINNED_MESSAGES
    );
  });

  const relationStatus = useSelector(
    (state: RootState) => state.chat.contactRelation,
  );

  // VOICE
  const { voiceData, voiceHandler, voiceUi } = useVoiceChat({
    onError: (error) => {
      enqueueSnackbar("Voice no supported. Please try again", {
        variant: "error",
      });
      console.log(error);
    },
  });

  // TRANSLATE
  const { handleTranslateMessage } = useTranslationMessage();

  // BACKGROUND
  const background = useChatBackground(conversationId);

  // 1. SUB-HOOK: Sub-actions Thêm/Sửa/Chấp nhận kết bạn
  const {
    openAddContactModal,
    invitationMessage,
    addContactSubmitting,
    loadingAction,
    setInvitationMessage,
    handleCancelInvitation,
    handleDeclineInvitation,
    handleAcceptInvitation,
    handleOpenAddContactModal,
    handleCloseAddContactModal,
    handleSubmitAddContact,
  } = useContactAction({ userData, currentUser });

  // 2. SUB-HOOK: Gửi tin nhắn, file, voice, GIF, link preview
  const {
    inputText,
    files,
    messageReplyed,
    selectedGif,
    linkPreview,
    isLoadingLinkPreview,
    setInputText,
    setMessageReplyed,
    setLinkPreview,
    handleSend,
    handleResend,
    handleUploadFile,
    handleRemoveFile,
    handleSelectGif,
    onRemoveGif,
    applyEmoji,
    handleCancelUpload,
    handleDropFiles,
  } = useSendMessage({
    conversationId,
    currentUserId,
    voiceData,
    voiceUi,
    voiceHandler,
    setMessages,
  });

  // 3. SUB-HOOK: Tìm kiếm tin nhắn & Phân trang cuộn
  const {
    messagesSearch,
    isSearchDrawerOpen,
    isProfileDrawerOpen,
    searchKeyword,
    currentSearchIndex,
    highlightedMessageId,
    handleSearchMessage,
    closeSearchDrawer,
    navigateToSearchResult,
    navigateToMessage,
    goToNextSearch,
    goToPrevSearch,
    handleScroll,
    openProfileDrawer,
    closeProfileDrawer,
  } = useMessageSearch({
    conversationId,
    messages,
    setMessages,
  });

  // 4. SUB-HOOK: Quản lý Socket events & Reconnect Sync
  useChatMessageSocket({
    conversationId,
    currentUserId,
    userData,
    inputText,
    setMessages,
  });

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior,
      });
      return;
    }
    messagesEndRef.current?.scrollIntoView({
      behavior,
      block: "end",
    });
  }, []);

  // FETCH DANH SÁCH MESSAGE BAN ĐẦU
  useEffect(() => {
    let isCancelled = false;
    shouldScrollInitialRef.current = true;
    isNearBottomRef.current = true;
    prevLastMessageIdRef.current = null;
    setShowScrollToBottom(false);

    const fetchMessages = async () => {
      if (!conversationId) return;
      setIsMessagesLoading(true);
      try {
        const conversationRes =
          await ConversationsAPI.getConversationById(conversationId);

        if (isCancelled) return;

        const pinMessages =
          conversationRes.data.data.conversation.pinMessages || [];
        dispatch(
          setAllPinnedMessagesByConversation({
            conversationId,
            pinMessages,
          }),
        );

        dispatch(setUserData(conversationRes.data.data.user));

        dispatch(
          updateContactRelation({
            userId: conversationRes.data.data.user?.userId,
            relation: conversationRes.data.data.user?.relationStatus,
          }),
        );

        dispatch(
          setBlockStatus({
            userId: conversationRes.data.data.conversation.block?.userId,
            isBlockedByMe: conversationRes.data.data.conversation.block?.isBlockedByMe,
            isBlockedMe: conversationRes.data.data.conversation.block?.isBlockedMe,
          }),
        );

        setMessages(conversationRes.data.data.messages);
        // update targetLanguage
        if (conversationRes.data.data.conversation.targetLanguage && conversationId) {
          dispatch(
            setTargetLanguageByConversation({
              conversationId,
              targetLanguage: conversationRes.data.data.conversation.targetLanguage,
            })
          );
        }

        if (conversationId) {
          dispatch(
            setConversationBackground({ // Để đồng bộ cho các bên realtime + Picker background
              conversationId,
              background: conversationRes.data.data.conversation.background ?? null,
              uploadedBackgrounds:
                conversationRes.data.data.conversation.uploadedBackgrounds || [],
            })
          );
        }

        await emitConversationRead(conversationId);
      } catch (error) {
        if (!isCancelled) {
          console.error("Fetch messages error:", error);
        }
      } finally {
        if (!isCancelled) {
          setIsMessagesLoading(false);
        }
      }
    };

    fetchMessages();

    return () => {
      isCancelled = true;
    };
  }, [conversationId, dispatch]);

  useEffect(() => {
    if (isMessagesLoading || !messages.length) return;

    const lastMsg = messages[messages.length - 1];
    const lastMsgId = lastMsg?.id || lastMsg?.tempMessageId || null;

    if (shouldScrollInitialRef.current) {
      shouldScrollInitialRef.current = false;
      prevLastMessageIdRef.current = lastMsgId;
      const rafId = requestAnimationFrame(() => {
        scrollToBottom("auto");
      });
      const timer = setTimeout(() => {
        scrollToBottom("auto");
      }, 120);
      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(timer);
      };
    }

    if (lastMsgId && lastMsgId !== prevLastMessageIdRef.current) {
      prevLastMessageIdRef.current = lastMsgId;
      const isMyNewMessage = String(lastMsg?.senderId) === String(currentUserId);
      if (isNearBottomRef.current || isMyNewMessage) {
        const rafId = requestAnimationFrame(() => {
          scrollToBottom("smooth");
        });
        return () => cancelAnimationFrame(rafId);
      }
    }
  }, [isMessagesLoading, messages, currentUserId, scrollToBottom]);

  const onMessagesScroll = useCallback(
    async (e: React.UIEvent<HTMLDivElement>) => {
      const target = e.currentTarget;
      const distanceFromBottom =
        target.scrollHeight - target.scrollTop - target.clientHeight;
      isNearBottomRef.current = distanceFromBottom < 180;
      setShowScrollToBottom(distanceFromBottom > 180);
      await handleScroll(e);
    },
    [handleScroll]
  );

  // Xử lý normalize messages
  const normalizedMessages = useMemo(() => {
    return messages.map((msg) => {
      const isLeft = String(msg.senderId) !== String(currentUserId);

      return {
        msg,
        isLeft,
        displayName: isLeft
          ? userData?.nickname || userData?.fullname || "Unknown"
          : currentUserDisplayName,
        avatar: isLeft ? userData?.avatar || "" : currentUserAvatar,
      };
    });
  }, [messages, userData, currentUserAvatar, currentUserDisplayName, currentUserId]);

  // PIN
  const onUnPin = async (messageId: string, attachmentId: string | null) => {
    if (!conversationId || !messageId) return;

    try {
      await dispatch(
        onDeletePinMessageConversation({
          conversationId,
          messageId,
          attachmentId,
        }),
      ).unwrap();
    } catch (error) {
      console.error("UNPIN MESSAGE ERROR:", error);
    }
  };

  // Emotion
  const handleEmotion = async (messageId: string, emotion: string) => {
    try {
      if (!conversationId || !messageId || !emotion) return;

      const payload = {
        emotion,
      };

      await ChatAPI.onReactionMessage(payload, conversationId, messageId);
    } catch (error) {
      console.log("ERROE EMOTION: ", error);
    }
  };

  const handleUnReactEmotionMessage = async (messageId: string) => {
    try {
      if (!conversationId || !messageId) return;

      await ChatAPI.onUnReactEmotion(conversationId, messageId);
    } catch (error) {
      console.log("ERROE EMOTION: ", error);
    }
  };

  // Share Message
  const onHandleShare = async (
    targetConversationIds: string[],
    messageId: string,
  ) => {
    try {
      if (!targetConversationIds.length || !messageId) return;

      await ChatAPI.onForwardMessage(messageId, targetConversationIds);

    } catch (error) {
      console.log("ERROE SHARE: ", error);
    }
  };

  const selection = useMessageSelection({
    conversationId,
    messages,
    currentUserId,
    currentUserDisplayName,
    otherUserDisplayName: userData?.nickname || userData?.fullname || "User",
    onShareMessage: onHandleShare,
  });

  const onHandleTranslation = async (message: MessageType) => {
    const res = await handleTranslateMessage(message.id)
    if (!res) return

    setMessages((prev) => {
      return prev.map((msg) => {
        if (msg.id === message.id) {
          return {
            ...msg,
            translations: {
              ...(msg.translations || {}),
              [res.data.data.targetLanguage]: res.data.data.translation,
            }
          }
        }
        return msg
      })
    })
  }


  //Xử lý kéo thả file
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Khi file được kéo qua
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Ngăn sự kiện lan đến các phần tử cha
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  // Khi file rời khỏi frame chat
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Ngăn sự kiện lan đến các phần tử cha
    // Tránh bị nhấp nháy khi rê qua các element con
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDraggingOver(false);
    }
  };

  // Thả file
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Ngăn sự kiện lan đến các phần tử cha
    setIsDraggingOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      handleDropFiles(droppedFiles);
    }
  };

  return {
    ui: {
      normalizedMessages,
      openAddContactModal,
      invitationMessage,
      addContactSubmitting,
      loadingAction,
      files,
      voiceUi,
      isSearchDrawerOpen,
      isProfileDrawerOpen,
      linkPreview,
      isLoadingLinkPreview,
      isMessagesLoading,
      isDraggingOver,
      showScrollToBottom,
      background: background.ui,
      selection: {
        isSelectionMode: selection.isSelectionMode,
        selectedIds: selection.selectedIds,
        selectedMessages: selection.selectedMessages,
        isSubmitting: selection.isSubmitting,
        isShareModalOpen: selection.isShareModalOpen,
        canCopy: selection.canCopy,
        canShare: selection.canShare,
        canRevoke: selection.canRevoke,
        selectionContextValue: selection.selectionContextValue,
      },
    },

    data: {
      conversationId,
      userData,
      inputText,
      relationStatus,
      selectedGif,
      messageReplyed,
      pinMessages,
      voiceData,
      messagesSearch,
      searchKeyword,
      currentSearchIndex,
      highlightedMessageId,
      currentUserId,
      targetLanguage,
      background: background.data,
    },

    handler: {
      setInputText,
      setMessageReplyed,
      handleSend,
      onAddContact: handleOpenAddContactModal,
      onCloseAddContactModal: handleCloseAddContactModal,
      onChangeAddContactMessage: setInvitationMessage,
      onSubmitAddContact: handleSubmitAddContact,
      onAcceptInvitation: handleAcceptInvitation,
      onDeclineInvitation: handleDeclineInvitation,
      onCancelInvitation: handleCancelInvitation,
      onChangeFile: handleUploadFile,
      onRemoveFile: handleRemoveFile,
      onApplyEmoji: applyEmoji,
      onSelectGif: handleSelectGif,
      onRemoveGif: onRemoveGif,
      onUnPin,
      voiceHandler,
      handleEmotion,
      handleUnReactEmotionMessage,
      onHandleShare,
      handleResend,
      handleSearchMessage,
      closeSearchDrawer,
      navigateToSearchResult,
      navigateToMessage,
      goToNextSearch,
      goToPrevSearch,
      handleScroll: onMessagesScroll,
      scrollToBottom,
      openProfileDrawer,
      closeProfileDrawer,
      setLinkPreview,
      handleReCall: (type: "video" | "voice") => dispatch(openCallModal({ type })),
      handleCancelUpload,
      handleTranslateMessage: onHandleTranslation,
      handleDropFiles,
      handleDragOver,
      handleDragLeave,
      handleDrop,
      background: background.handler,
      selection: {
        setIsShareModalOpen: selection.setIsShareModalOpen,
        toggleSelection: selection.toggleSelection,
        cancelSelection: selection.cancelSelection,
        handleCopySelected: selection.handleCopySelected,
        handleDeleteSelected: selection.handleDeleteSelected,
        handleRevokeSelected: selection.handleRevokeSelected,
        handleShareSelected: selection.handleShareSelected,
      },
    },

    ref: {
      messagesEndRef,
      messagesContainerRef,
    },
  };
}
