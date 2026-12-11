import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import ConversationsAPI from "../../../api/client/Conversation.api";
import { deleteConversation } from "../../../redux/client/conversation.redux";
import type { AppDispatch } from "../../../redux/store";

export function useDeleteConversation() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { conversationId: activeConversationId } = useParams();
  const [isLoadingDelete, setIsLoadingDelete] = useState(false);

  const onDeleteConversation = async (targetConversationId?: string) => {
    try {
      if (!targetConversationId) return false;

      setIsLoadingDelete(true);

      const res = await ConversationsAPI.onDeleteConversation(targetConversationId);

      if (res.status === 200) {
        await dispatch(deleteConversation({ conversationId: targetConversationId }));
        enqueueSnackbar("Delete Conversation Success", { variant: "success" });

        if (String(activeConversationId) === String(targetConversationId)) {
          navigate("/chat", { replace: true });
        }

        return true;
      }

      return false;
    } catch (error) {
      console.log(error);
      return false;
    } finally {
      setIsLoadingDelete(false);
    }
  };

  return {
    isLoadingDelete,
    onDeleteConversation,
  };
}
