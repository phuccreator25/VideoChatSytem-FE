import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import backgroundAdminAPI from "../../api/admin/backgroundAdmin.api";
import { putBinaryToS3 } from "../../helpers/uploadS3.helper";
import { compressImageHelper } from "../../helpers/compressImage.helper";
import type {
  AdminChatBackgroundItem,
  BackgroundFormPayload,
  BackgroundType,
  typeQueryBackgroundAdmin,
} from "../../types/admin/backgroundAdmin.type";

type Pagination = {
  total: number;
  totalPages: number;
};

export function useBackgroundAdmin() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState<AdminChatBackgroundItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [loadingUsage, setLoadingUsage] = useState<boolean>(false);
  const [deleteUsageCount, setDeleteUsageCount] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<AdminChatBackgroundItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminChatBackgroundItem | null>(null);

  const { typeFilter, statusFilter, searchFilter, query, page, limit } = useMemo(() => {
    const type = searchParams.get("type") || "all";
    const isActive = searchParams.get("isActive") || "all";
    const search = searchParams.get("search") || "";
    const parsedPage = Math.max(1, Number(searchParams.get("page")) || 1);
    const parsedLimit = Math.max(1, Number(searchParams.get("limit")) || 8);

    const apiQuery: typeQueryBackgroundAdmin = {};
    if (type !== "all") apiQuery.type = type;
    if (isActive === "true" || isActive === "false") apiQuery.isActive = isActive;
    if (search.trim()) apiQuery.search = search.trim();

    return {
      typeFilter: type as "all" | BackgroundType,
      statusFilter: isActive as "all" | "true" | "false",
      searchFilter: search,
      query: apiQuery,
      page: parsedPage,
      limit: parsedLimit,
    };
  }, [searchParams]);

  const [searchInput, setSearchInput] = useState<string>(searchFilter);

  useEffect(() => {
    setSearchInput(searchFilter);
  }, [searchFilter]);

  const updateSearchParam = useCallback(
    (key: string, value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value || value === "all") {
            next.delete(key);
          } else {
            next.set(key, value);
          }
          next.set("page", "1");
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== searchFilter) {
        updateSearchParam("search", searchInput.trim());
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, searchFilter, updateSearchParam]);

  const onGetData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await backgroundAdminAPI.onGetData({ query, page, limit });
      const result = res.data?.data;
      setItems(result?.backgrounds || []);
      setPagination({
        total: Number(result?.pagination?.total || 0),
        totalPages: Number(result?.pagination?.totalPages || 0),
      });
    } catch (error) {
      console.error("ERROR FETCH BACKGROUNDS:", error);
    } finally {
      setLoading(false);
    }
  }, [query, page, limit]);

  useEffect(() => {
    onGetData();
  }, [onGetData]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: AdminChatBackgroundItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSave = async (payload: BackgroundFormPayload) => {
    try {
      setSubmitting(true);
      let finalValue = payload.value;

      if (payload.type === "image" && payload.file) {
        const uploadFile = await compressImageHelper(payload.file);
        const tempAttachmentId = `bg-${Date.now()}`;
        const presignRes = await backgroundAdminAPI.onPresignImage([
          {
            tempAttachmentId,
            fileName: uploadFile.name,
            fileSize: uploadFile.size,
            mimeType: uploadFile.type,
          },
        ]);

        const presignItem = presignRes.data?.data?.[0];
        if (!presignItem?.presignedUrl || !presignItem?.publicUrl) {
          throw new Error("Failed to generate presigned URL");
        }

        await putBinaryToS3(
          presignItem.presignedUrl,
          uploadFile,
          uploadFile.type
        );
        finalValue = presignItem.publicUrl;
      }

      const requestPayload = {
        name: payload.name,
        type: payload.type,
        value: finalValue,
        isActive: payload.isActive,
      };

      if (editingItem) {
        await backgroundAdminAPI.onUpdate(editingItem._id, requestPayload);
        enqueueSnackbar("Updated background successfully", {
          variant: "success",
        });
      } else {
        await backgroundAdminAPI.onCreate(requestPayload);
        enqueueSnackbar("Created background successfully", {
          variant: "success",
        });
      }

      setIsModalOpen(false);
      setEditingItem(null);
      await onGetData();
    } catch (error) {
      console.error("ERROR SAVE BACKGROUND:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (id: string) => {
    const target = items.find((item) => item._id === id);
    if (!target) return;

    try {
      await backgroundAdminAPI.onUpdate(id, { isActive: !target.isActive });
      setItems((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isActive: !item.isActive } : item
        )
      );
      enqueueSnackbar("Updated background status", { variant: "success" });
    } catch (error) {
      console.error("ERROR TOGGLE BACKGROUND:", error);
    }
  };

  const handleOpenDelete = async (item: AdminChatBackgroundItem) => {
    setDeleteTarget(item);
    setDeleteUsageCount(0);
    try {
      setLoadingUsage(true);
      const res = await backgroundAdminAPI.onGetUsage(item._id);
      setDeleteUsageCount(Number(res.data?.data?.usageCount || 0));
    } catch (error) {
      console.error("ERROR FETCH BACKGROUND USAGE:", error);
    } finally {
      setLoadingUsage(false);
    }
  };

  const handleCloseDelete = () => {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteUsageCount(0);
  };

  const handleHideInstead = async () => {
    if (!deleteTarget || deleting) return;
    try {
      setDeleting(true);
      await backgroundAdminAPI.onUpdate(deleteTarget._id, { isActive: false });
      setItems((prev) =>
        prev.map((item) =>
          item._id === deleteTarget._id ? { ...item, isActive: false } : item
        )
      );
      setDeleteTarget(null);
      setDeleteUsageCount(0);
      enqueueSnackbar("Background has been hidden instead of deleted", {
        variant: "success",
      });
    } catch (error) {
      console.error("ERROR HIDE BACKGROUND:", error);
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    try {
      setDeleting(true);
      await backgroundAdminAPI.onDelete(deleteTarget._id);
      setItems((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
      setDeleteUsageCount(0);
      enqueueSnackbar("Deleted background successfully", { variant: "success" });
      await onGetData();
    } catch (error) {
      console.error("ERROR DELETE BACKGROUND:", error);
    } finally {
      setDeleting(false);
    }
  };

  return {
    ui: {
      loading,
      submitting,
      deleting,
      loadingUsage,
      deleteUsageCount,
      isModalOpen,
      editingItem,
      deleteTarget,
      typeFilter,
      statusFilter,
      searchInput,
      page,
      limit,
    },
    data: {
      items,
      pagination,
    },
    handler: {
      onGetData,
      setSearchInput,
      setTypeFilter: (val: string) => updateSearchParam("type", val),
      setStatusFilter: (val: string) => updateSearchParam("isActive", val),
      handleOpenCreate,
      handleOpenEdit,
      handleCloseModal,
      handleSave,
      handleToggleActive,
      handleOpenDelete,
      handleCloseDelete,
      handleHideInstead,
      handleConfirmDelete,
    },
  };
}
