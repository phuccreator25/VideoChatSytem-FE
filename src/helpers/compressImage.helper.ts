const canvasToCompressedFile = (
  canvas: HTMLCanvasElement,
  originalName: string,
  quality: number
): Promise<File | null> => {
  return new Promise((resolve) => {
    canvas.toBlob(
      (webpBlob) => {
        if (webpBlob && webpBlob.type === "image/webp") {
          const newFileName = originalName.replace(/\.[^/.]+$/, "") + ".webp";
          return resolve(
            new File([webpBlob], newFileName, {
              type: "image/webp",
              lastModified: Date.now(),
            })
          );
        }

        // Fallback về JPEG nếu trình duyệt không hỗ trợ WebP
        canvas.toBlob(
          (jpegBlob) => {
            if (!jpegBlob) return resolve(null);
            const newFileName = originalName.replace(/\.[^/.]+$/, "") + ".jpg";
            resolve(
              new File([jpegBlob], newFileName, {
                type: "image/jpeg",
                lastModified: Date.now(),
              })
            );
          },
          "image/jpeg",
          quality
        );
      },
      "image/webp",
      quality
    );
  });
};

export const compressImageHelper = async (
  file: File,
  maxWidth = 1920,
  quality = 0.8
): Promise<File> => {
  if (
    !file.type.startsWith("image/") ||
    file.type === "image/gif" ||
    file.type === "image/svg+xml"
  ) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;

    // Giữ nguyên tỷ lệ khung hình nếu vượt quá chiều rộng tối đa
    if (width > maxWidth) {
      height = Math.round((height * maxWidth) / width);
      width = maxWidth;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, width, height);

    const compressed = await canvasToCompressedFile(canvas, file.name, quality);
    return compressed ?? file;
  } catch (error) {
    console.error("Image compression error:", error);
    return file;
  }
};

export const compressMultipleImagesHelper = (files: File[]): Promise<File[]> => {
  return Promise.all(files.map((file) => compressImageHelper(file)));
};
