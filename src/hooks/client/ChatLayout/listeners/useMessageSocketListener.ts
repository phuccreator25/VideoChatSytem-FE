import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import type { MessageType } from "../../../../types/chat/chat.model.type";
import type { ConversationReadPayload } from "../../../../types/chat/chat.payload.type";
import type { TypingSocket } from "../../../../types/chat/chat.socket.type";
import {
  onGetConversations,
  resetUnread,
  setConversationBackground,
  updateConversationByMessage,
} from "../../../../redux/client/conversation.redux";
import { setIsTyping } from "../../../../redux/client/chat.redux";
import {
  bindConversationReadSuccess,
  bindMessageNew,
  bindTypingMessageSuccess,
  unbindConversationReadSuccess,
  unbindMessageNew,
  unbindTypingMessageSuccess,
  bindDeleteMessage,
  unbindDeleteMessage,
  bindRevokeMessage,
  unbindRevokeMessage,
  bindConversationBackgroundUpdated,
  unbindConversationBackgroundUpdated,
  type ConversationBackgroundUpdatedSocket,
} from "../../../../socket/client/message.socket";
import { showTabNotification } from "../../../../helpers/client/tabNotification";
import type { ProfileData } from "../../../../types/data.type";

type UseMessageSocketListenerProps = {
  currentUserId: string;
  conversationId?: string;
  currentUser: ProfileData;
};

export default function useMessageSocketListener({
  currentUserId,
  conversationId,
  currentUser,
}: UseMessageSocketListenerProps) {
  const dispatch = useDispatch<AppDispatch>();
  const conversations = useSelector(
    (state: RootState) => state.conversation.conversations,
  );

  const conversationsRef = useRef(conversations);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    if (!currentUser) return;

    const handleUpdateConversation = async (
      payload: ConversationReadPayload,
    ) => {
      dispatch(
        resetUnread({
          conversationId: payload.conversationId,
        }),
      );
    };

    const handleNewMessage = (payload: MessageType) => {
      const currentConversations = conversationsRef.current;
      const exitsConversation = currentConversations.some(
        (c) => c.id === payload.conversationId,
      );

      if (!exitsConversation) {
        dispatch(onGetConversations());
      } else {
        dispatch(
          updateConversationByMessage({
            currentUserId,
            message: payload,
            openingConversationId: conversationId,
          }),
        );
      }

      // Play sound, show tab notification and red dot favicon badge for incoming messages
      const isMyMessage = String(payload.senderId) === String(currentUserId);
      if (!isMyMessage) {
        const isActiveConversation =
          String(conversationId) === String(payload.conversationId);
        const isTabActive =
          document.hasFocus() && document.visibilityState === "visible";

        if (!isActiveConversation || !isTabActive) {
          const conversation = currentConversations.find(
            (c) => String(c.id) === String(payload.conversationId),
          );
          const senderName = conversation?.name || "User";

          let messageContent = "Sent a message";
          if (payload.type === "text" && payload.content) {
            messageContent = payload.content;
          } else if (payload.type === "file") {
            messageContent = "Sent an attachment";
          } else if (payload.type === "gif") {
            messageContent = "Sent a GIF";
          }

          showTabNotification(senderName, messageContent);
        }
      }
    };

    const handleTypingEvent = async (payload: TypingSocket) => {
      if (payload.targetUserId !== currentUserId) return;

      dispatch(setIsTyping(payload));
    };

    const handleDeleteMessage = () => {
      dispatch(onGetConversations());
    };

    const handleRevokeMessage = () => {
      dispatch(onGetConversations());
    };

    const handleBackgroundUpdated = (payload: ConversationBackgroundUpdatedSocket) => {
      dispatch(setConversationBackground(payload));
    };

    bindConversationReadSuccess(handleUpdateConversation);
    bindMessageNew(handleNewMessage);
    bindTypingMessageSuccess(handleTypingEvent);
    bindDeleteMessage(handleDeleteMessage);
    bindRevokeMessage(handleRevokeMessage);
    bindConversationBackgroundUpdated(handleBackgroundUpdated);

    return () => {
      unbindConversationReadSuccess(handleUpdateConversation);
      unbindMessageNew(handleNewMessage);
      unbindTypingMessageSuccess(handleTypingEvent);
      unbindDeleteMessage(handleDeleteMessage);
      unbindRevokeMessage(handleRevokeMessage);
      unbindConversationBackgroundUpdated(handleBackgroundUpdated);
    };
  }, [dispatch, currentUserId, conversationId, currentUser]);
}
