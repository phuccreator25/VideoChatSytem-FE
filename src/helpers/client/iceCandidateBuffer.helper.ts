const pendingCandidatesByConversation = new Map<string, RTCIceCandidateInit[]>();
//lưu trữ candidate của callee, khi nhận tín hiệu riging thì call modal chưa mở -> pẻerConect chua khởi tạo
// nên dùng helper này lưu trữ tránh mất candidate
export const pushPendingIceCandidate = (
  conversationId: string,
  candidate: RTCIceCandidateInit
) => {
  if (!conversationId || !candidate) return;
  const key = String(conversationId);
  const existing = pendingCandidatesByConversation.get(key) || [];
  existing.push(candidate);
  pendingCandidatesByConversation.set(key, existing);
};

export const consumePendingIceCandidates = (
  conversationId: string
): RTCIceCandidateInit[] => {
  if (!conversationId) return [];
  const key = String(conversationId);
  const items = pendingCandidatesByConversation.get(key) || [];
  pendingCandidatesByConversation.delete(key);
  return items;
};

export const clearPendingIceCandidates = (conversationId?: string) => {
  if (!conversationId) {
    pendingCandidatesByConversation.clear();
    return;
  }
  pendingCandidatesByConversation.delete(String(conversationId));
};
