import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { enqueueSnackbar } from "notistack";
import ChatAPI from "../../../../api/client/Chat.api";
import { formatCopyTimestamp } from "../../../../helpers/formatDate.helper";
import type { MessageType } from "../../../../types/chat/chat.model.type";

type MessageSelectionContextValue = {
  isSelectionMode: boolean;
  startSelection: (messageId: string) => void;
};

// context giúp component tầng cuối không cần phải truyền props qua nhiều tầng
export const MessageSelectionContext = createContext<MessageSelectionContextValue>({
  isSelectionMode: false,
  startSelection: () => {},
});

export const useMessageSelectionContext = () => useContext(MessageSelectionContext); 

type UseMessageSelectionParams = {
  conversationId?: string;
  messages: MessageType[];
  currentUserId: string;
  currentUserDisplayName: string;
  otherUserDisplayName: string;
  onShareMessage: (targetConversationIds: string[], messageId: string) => Promise<void>;
};

export function useMessageSelection({
  conversationId,
  messages,
  currentUserId,
  currentUserDisplayName,
  otherUserDisplayName,
  onShareMessage,
}: UseMessageSelectionParams) {
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const cancelSelection = useCallback(() => {
    setIsSelectionMode(false);
    setSelectedIds([]);
    setIsShareModalOpen(false);
  }, []);

  useEffect(() => {
    cancelSelection();
  }, [conversationId, cancelSelection]);

  useEffect(() => {
    if (!isSelectionMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        cancelSelection();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSelectionMode, cancelSelection]);

  const startSelection = useCallback((messageId: string) => {
    if (!messageId) return;
    setIsSelectionMode(true);
    setSelectedIds([messageId]);
  }, []);

  const toggleSelection = useCallback((messageId: string) => {
    if (!messageId) return;
    setSelectedIds((prev) =>
      prev.includes(messageId)
        ? prev.filter((id) => id !== messageId)
        : [...prev, messageId]
    );
  }, []);

  const selectedMessages = useMemo(() => {
    if (selectedIds.length === 0) return [];
    const selectedSet = new Set(selectedIds);
    return messages
      .filter((m) => selectedSet.has(m.id))
      .sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
      );
  }, [messages, selectedIds]);

  const canCopy = useMemo(
    () =>
      selectedMessages.some(
        (m) =>
          !m.isRevoked &&
          (Boolean(m.content?.trim()) || Boolean(m.attachments?.length))
      ),
    [selectedMessages]
  );

  const canShare = useMemo(
    () =>
      selectedMessages.length > 0 &&
      selectedMessages.some((m) => !m.isRevoked && m.type !== "call"),
    [selectedMessages]
  );

  const canRevoke = useMemo(
    () =>
      selectedMessages.length > 0 &&
      selectedMessages.every(
        (m) => m.senderId === currentUserId && !m.isRevoked
      ),
    [selectedMessages, currentUserId]
  );

  const handleCopySelected = useCallback(async () => {
    if (!canCopy) return;

    const lines = selectedMessages
      .filter((m) => !m.isRevoked)
      .map((m) => {
        const timeStr = formatCopyTimestamp(m.createdAt);
        const senderName =
          m.senderId === currentUserId
            ? currentUserDisplayName
            : otherUserDisplayName;
        const body =
          m.content?.trim() ||
          (m.type === "gif"
            ? "[GIF]"
            : m.attachments?.length
            ? "[Attachment]"
            : "");
        if (!body) return null;
        return timeStr
          ? `[${timeStr}] ${senderName}: ${body}`
          : `${senderName}: ${body}`;
      })
      .filter((line): line is string => Boolean(line));

    if (lines.length === 0) return;

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      enqueueSnackbar(`Copied ${lines.length} message(s)`, {
        variant: "success",
      });
    } catch {
      enqueueSnackbar("Failed to copy messages", { variant: "error" });
    }
  }, [
    canCopy,
    selectedMessages,
    currentUserId,
    currentUserDisplayName,
    otherUserDisplayName,
  ]);

  const handleDeleteSelected = useCallback(async () => {
    if (!conversationId || selectedMessages.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const results = await Promise.allSettled(
        selectedMessages.map((m) =>
          ChatAPI.onDeleteMessage(conversationId, m.id)
        )
      );
      const successCount = results.filter((r) => r.status === "fulfilled").length;
      if (successCount > 0) {
        enqueueSnackbar(`Deleted ${successCount} message(s)`, {
          variant: "success",
        });
        setSelectedIds([]);
      }
    } catch {
      enqueueSnackbar("Failed to delete messages", { variant: "error" });
    } finally {
      setIsSubmitting(false);
    }
  }, [conversationId, selectedMessages, isSubmitting]);

  const handleRevokeSelected = useCallback(async () => {
    if (!conversationId || !canRevoke || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const results = await Promise.allSettled(
        selectedMessages.map((m) =>
          ChatAPI.onRevokeMessage(conversationId, m.id)
        )
      );
      const successCount = results.filter((r) => r.status === "fulfilled").length;
      if (successCount > 0) {
        enqueueSnackbar(`Revoked ${successCount} message(s)`, {
          variant: "success",
        });
        setSelectedIds([]);
      }
    } catch {
      enqueueSnackbar("Failed to revoke messages", { variant: "error" });
    } finally {
      setIsSubmitting(false);
    }
  }, [conversationId, canRevoke, selectedMessages, isSubmitting]);

  const handleShareSelected = useCallback(
    async (targetConversationIds: string[], messageIds: string[]) => {
      const shareableIds = messageIds.filter((id) => {
        const found = selectedMessages.find((m) => m.id === id);
        return found && !found.isRevoked && found.type !== "call";
      });
      for (const id of shareableIds) {
        await onShareMessage(targetConversationIds, id);
      }
    },
    [selectedMessages, onShareMessage]
  );

  const selectionContextValue = useMemo(
    () => ({ isSelectionMode, startSelection }),
    [isSelectionMode, startSelection]
  );

  return {
    isSelectionMode,
    selectedIds,
    selectedMessages,
    isSubmitting,
    isShareModalOpen,
    canCopy,
    canShare,
    canRevoke,
    selectionContextValue,
    setIsShareModalOpen,
    startSelection,
    toggleSelection,
    cancelSelection,
    handleCopySelected,
    handleDeleteSelected,
    handleRevokeSelected,
    handleShareSelected,
  };
}
