import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { enqueueSnackbar } from "notistack";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { setConversationBackground } from "../../../../redux/client/conversation.redux";
import BackgroundAPI from "../../../../api/client/Background.api";
import uploadAPI from "../../../../api/client/upload.api";
import { putBinaryToS3 } from "../../../../helpers/uploadS3.helper";
import { compressImageHelper } from "../../../../helpers/compressImage.helper";
import type {
  BackgroundPresetItem,
  ConversationBackground,
  UploadedBackgroundItem,
} from "../../../../types/chat/chatBackground.type";
import { ALLOWED_BG_MIME, MAX_BG_FILE_SIZE, MAX_UPLOADED_BACKGROUNDS } from "../../../../data/backgroundPreview.helper";

const EMPTY_UPLOADED_BACKGROUNDS: UploadedBackgroundItem[] = [];

export function useChatBackground(conversationId?: string) {
  const dispatch = useDispatch<AppDispatch>();

  const savedBackground = useSelector((state: RootState) =>
    conversationId
      ? state.conversation.backgroundByConversation[conversationId] ?? null
      : null
  );

  const uploadedBackgrounds = useSelector((state: RootState) =>
    conversationId
      ? state.conversation.uploadedBackgroundsByConversation[conversationId] ||
        EMPTY_UPLOADED_BACKGROUNDS
      : EMPTY_UPLOADED_BACKGROUNDS
  );

  const [allPresets, setAllPresets] = useState<BackgroundPresetItem[]>([]);
  const [isBgPickerOpen, setIsBgPickerOpen] = useState(false);
  const [draftBackground, setDraftBackground] = // xem trước trong lúc chọn bg
    useState<ConversationBackground | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingBgId, setDeletingBgId] = useState<string | null>(null);
  const actionLockRef = useRef(false);

  useEffect(() => {
    setIsBgPickerOpen(false);
    setDraftBackground(null);
  }, [conversationId]);

  const onGetData = useCallback(async () => {
    try {
      const res = await BackgroundAPI.onGetData();
      setAllPresets(res.data?.data || []);
    } catch (error) {
      console.error("Failed to fetch background presets:", error);
    }
  }, []);

  const presets = useMemo(
    () =>
      allPresets.filter(
        (item) => item.type === "gradient" || item.type === "pattern"
      ),
    [allPresets]
  );

  const systemImages = useMemo(
    () => allPresets.filter((item) => item.type === "image"),
    [allPresets]
  );

  const openBackgroundPicker = useCallback(() => {
    setDraftBackground(savedBackground);
    setIsBgPickerOpen(true);
    onGetData();
  }, [savedBackground, onGetData]);

  const cancelBackgroundPicker = useCallback(() => {
    setDraftBackground(savedBackground);
    setIsBgPickerOpen(false);
  }, [savedBackground]);

  const applyBackground = useCallback(async () => {
    if (!conversationId || isSubmitting) return;

    try {
      setIsSubmitting(true);

      let payload: {
        backgroundId?: string | null;
        uploadedBackgroundId?: string | null;
      } = {};

      if (draftBackground?.backgroundId) {
        payload = { backgroundId: draftBackground.backgroundId };
      } else if (draftBackground?.value) {
        const matchedUpload = uploadedBackgrounds.find(
          (item) => item.url === draftBackground.value
        );
        if (matchedUpload) {
          payload = { uploadedBackgroundId: matchedUpload.id };
        }
      }

      const res = await BackgroundAPI.updateBackground(conversationId, payload);
      const nextBackground = res.data?.data?.background ?? null;

      dispatch(
        setConversationBackground({
          conversationId,
          background: nextBackground,
        })
      );

      setIsBgPickerOpen(false);
      enqueueSnackbar("Updated chat background", { variant: "success" });
    } catch (error) {
      console.error("Failed to update background:", error);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    conversationId,
    isSubmitting,
    draftBackground,
    uploadedBackgrounds,
    dispatch,
  ]);

  const uploadBackgroundFile = useCallback(
    async (file: File) => {
      if (!conversationId || isSubmitting || actionLockRef.current) return;

      if (uploadedBackgrounds.length >= MAX_UPLOADED_BACKGROUNDS) {
        enqueueSnackbar(
          `Maximum ${MAX_UPLOADED_BACKGROUNDS} uploaded backgrounds per conversation`,
          { variant: "warning" }
        );
        return;
      }

      if (file.type && !ALLOWED_BG_MIME.includes(file.type.toLowerCase())) {
        enqueueSnackbar("Background must be an image (JPG, PNG, WEBP, GIF, SVG)", {
          variant: "error",
        });
        return;
      }

      if (file.size > MAX_BG_FILE_SIZE) {
        enqueueSnackbar("Image size must not exceed 7MB", { variant: "error" });
        return;
      }

      try {
        actionLockRef.current = true;
        setIsSubmitting(true);
        setIsUploading(true);

        const uploadFile = await compressImageHelper(file);

        const presignRes = await uploadAPI.onPresignURL({
          files: [
            {
              fileName: uploadFile.name,
              fileSize: uploadFile.size,
              mimeType: uploadFile.type,
            },
          ],
          type: "background",
          conversationId,
        });

        const presignItem = presignRes.data?.data?.[0];
        if (!presignItem?.presignedUrl || !presignItem?.publicUrl) {
          throw new Error("Failed to get presigned URL");
        }

        await putBinaryToS3(
          presignItem.presignedUrl,
          uploadFile,
          uploadFile.type
        );

        const saveRes = await BackgroundAPI.uploadBackground(
          conversationId,
          presignItem.publicUrl
        );
        const result = saveRes.data?.data;

        dispatch(
          setConversationBackground({
            conversationId,
            background: result?.background ?? null,
            uploadedBackgrounds: result?.uploadedBackgrounds,
          })
        );

        setDraftBackground(result?.background ?? null);
        enqueueSnackbar("Uploaded chat background", { variant: "success" });
      } catch (error) {
        console.error("Failed to upload background:", error);
      } finally {
        actionLockRef.current = false;
        setIsUploading(false);
        setIsSubmitting(false);
      }
    },
    [conversationId, isSubmitting, uploadedBackgrounds.length, dispatch]
  );

  const deleteUploadedBackground = useCallback(
    async (bgId: string) => {
      if (!conversationId || isSubmitting || actionLockRef.current) return;

      try {
        actionLockRef.current = true;
        setIsSubmitting(true);
        setDeletingBgId(bgId);
        const res = await BackgroundAPI.deleteUploadedBackground(
          conversationId,
          bgId
        );
        const result = res.data?.data;

        dispatch(
          setConversationBackground({
            conversationId,
            background: result?.background ?? null,
            uploadedBackgrounds: result?.uploadedBackgrounds,
          })
        );

        if (result?.background === null) {
          setDraftBackground(null);
        }
        enqueueSnackbar("Deleted uploaded background", { variant: "success" });
      } catch (error) {
        console.error("Failed to delete uploaded background:", error);
      } finally {
        actionLockRef.current = false;
        setDeletingBgId(null);
        setIsSubmitting(false);
      }
    },
    [conversationId, isSubmitting, dispatch]
  );

  const activeBackground = isBgPickerOpen ? draftBackground : savedBackground;

  return {
    ui: {
      isBgPickerOpen,
      isSubmitting,
      isUploading,
      deletingBgId,
      draftBackground,
      activeBackground,
    },
    data: {
      presets,
      systemImages,
      uploadedBackgrounds,
    },
    handler: {
      openBackgroundPicker,
      cancelBackgroundPicker,
      setDraftBackground,
      applyBackground,
      uploadBackgroundFile,
      deleteUploadedBackground,
    },
  };
}
