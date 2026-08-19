import React, { useRef, useState, useEffect } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { compressBookCover } from '../lib/imageUtils';

interface ImageUploaderProps {
  currentImageUrl?: string;
  onUpload: (data: { blob: Blob; localUrl: string }) => void;
}

export default function ImageUploader({ currentImageUrl, onUpload }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(currentImageUrl);

  // Sync prop changes for initial loads
  useEffect(() => {
    if (currentImageUrl !== previewUrl && !currentImageUrl?.startsWith('blob:')) {
      setPreviewUrl(currentImageUrl);
    }
  }, [currentImageUrl, previewUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressing(true);
      const result = await compressBookCover(file);
      
      // Memory management: clean up old object URL if replaced
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
      
      setPreviewUrl(result.localUrl);
      onUpload(result);
    } catch (error) {
      console.error('Error compressing image:', error);
    } finally {
      setIsCompressing(false);
      // Reset input value to allow uploading the same file again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Memory management: clean up on component unmount
  const latestUrlRef = useRef(previewUrl);
  useEffect(() => {
    latestUrlRef.current = previewUrl;
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (latestUrlRef.current && latestUrlRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(latestUrlRef.current);
      }
    };
  }, []);

  return (
    <div 
      onClick={() => !isCompressing && fileInputRef.current?.click()}
      className={`relative w-32 h-48 shrink-0 rounded-lg border-2 border-[#E6DFD3] border-dashed overflow-hidden flex flex-col items-center justify-center cursor-pointer bg-[var(--color-brand-bg)] text-gray-400 hover:text-[var(--color-brand-accent)] hover:border-[var(--color-brand-accent)] transition-colors ${isCompressing ? 'opacity-75 cursor-not-allowed' : 'group shadow-sm'}`}
    >
      {isCompressing ? (
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="animate-spin text-[var(--color-brand-accent)]" size={28} />
          <span className="text-[10px] font-bold text-center px-2">Compressing...</span>
        </div>
      ) : previewUrl ? (
        <>
          <img 
            src={previewUrl} 
            alt="Upload Book Cover" 
            className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" 
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 text-white gap-2">
            <Camera size={24} />
            <span className="text-[10px] font-bold uppercase tracking-wider text-center px-1">Change Cover</span>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 p-2">
          <Camera size={28} className="text-[#E6DFD3] group-hover:text-[var(--color-brand-accent)] transition-colors" />
          <span className="text-xs font-bold text-center px-1 text-gray-500 group-hover:text-[var(--color-brand-accent)]">Click to upload book cover</span>
        </div>
      )}

      <input 
        type="file" 
        accept="image/png, image/jpeg, image/webp" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />
    </div>
  );
}
