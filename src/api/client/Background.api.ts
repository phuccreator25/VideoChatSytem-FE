import axiosInterceptor from "../../config/axiosInterceptor";

const BackgroundAPI = {
  onGetData: (type?: string) =>
    axiosInterceptor.get("/conversations/backgrounds/presets", {
      params: type ? { type } : {},
    }),

  updateBackground: (
    conversationId: string,
    payload: {
      backgroundId?: string | null;
      uploadedBackgroundId?: string | null;
    }
  ) =>
    axiosInterceptor.put(`/conversations/${conversationId}/background`, payload),

  uploadBackground: (conversationId: string, url: string) =>
    axiosInterceptor.post(`/conversations/${conversationId}/background/upload`, {
      url,
    }),

  deleteUploadedBackground: (conversationId: string, bgId: string) =>
    axiosInterceptor.delete(
      `/conversations/${conversationId}/background/uploaded/${bgId}`
    ),
};

export default BackgroundAPI;
