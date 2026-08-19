export async function compressBookCover(file: File): Promise<{ blob: Blob; localUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      // Free memory for the original file URL
      URL.revokeObjectURL(objectUrl);

      let targetWidth = img.width;
      let targetHeight = img.height;

      // Scale down if width is greater than 600px
      if (targetWidth > 600) {
        targetWidth = 600;
        targetHeight = img.height * (600 / img.width);
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas 2d context'));
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      // Export as compressed JPEG
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const localUrl = URL.createObjectURL(blob);
            resolve({ blob, localUrl });
          } else {
            reject(new Error('Canvas toBlob failed'));
          }
        },
        'image/jpeg',
        0.75
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };

    img.src = objectUrl;
  });
}
