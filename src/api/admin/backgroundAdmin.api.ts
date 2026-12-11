import axiosInterceptorAdmin from "../../config/axiosInterceptorAdmin";
import type {
  BackgroundFormPayload,
  typeQueryBackgroundAdmin,
} from "../../types/admin/backgroundAdmin.type";

type PresignBackgroundFile = {
  tempAttachmentId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
};

const backgroundAdminAPI = {
  onGetData: ({
    query,
    page,
    limit,
  }: {
    query: typeQueryBackgroundAdmin;
    page: number;
    limit: number;
  }) =>
    axiosInterceptorAdmin.get("/admin/backgrounds", {
      params: {
        ...query,
        page,
        limit,
      },
    }),

  onCreate: (payload: Omit<BackgroundFormPayload, "file">) =>
    axiosInterceptorAdmin.post("/admin/backgrounds", payload),

  onUpdate: (
    id: string,
    payload: Partial<Omit<BackgroundFormPayload, "file">>
  ) => axiosInterceptorAdmin.put(`/admin/backgrounds/${id}`, payload),

  onGetUsage: (id: string) =>
    axiosInterceptorAdmin.get(`/admin/backgrounds/${id}/usage`),

  onDelete: (id: string) =>
    axiosInterceptorAdmin.delete(`/admin/backgrounds/${id}`),

  onPresignImage: (files: PresignBackgroundFile[]) =>
    axiosInterceptorAdmin.post("/admin/backgrounds/presigned-url", {
      files,
      type: "background",
    }),
};

export default backgroundAdminAPI;
