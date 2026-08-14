'use client';

import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { UploadCloud, File, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadToR2 } from './actions';

export interface R2UploadResult {
  key: string;
  url: string;
}

export interface R2UploaderProps {
  folder?: string;
  maxFiles?: number;
  maxFileSizeMB?: number;
  accept?: string;
  multiple?: boolean;
  value?: string[];
  onChange?: (urls: string[]) => void;
  onUploadSuccess?: (results: R2UploadResult[]) => void;
  onUploadError?: (error: string) => void;
  className?: string;
}

export default function R2Uploader({
  folder = 'uploads',
  maxFiles = 5,
  maxFileSizeMB = 10,
  accept = 'image/*',
  multiple = true,
  value = [],
  onChange,
  onUploadSuccess,
  onUploadError,
  className = '',
}: R2UploaderProps) {
  const [uploadedUrls, setUploadedUrls] = useState<string[]>(value);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);

    if (fileArray.length === 0) return;

    if (uploadedUrls.length + fileArray.length > maxFiles) {
      const msg = `You can only upload a maximum of ${maxFiles} file(s).`;
      toast.error(msg);
      if (onUploadError) onUploadError(msg);
      return;
    }

    const maxSizeBytes = maxFileSizeMB * 1024 * 1024;
    for (const file of fileArray) {
      if (file.size > maxSizeBytes) {
        const msg = `File "${file.name}" exceeds maximum allowed size of ${maxFileSizeMB}MB.`;
        toast.error(msg);
        if (onUploadError) onUploadError(msg);
        return;
      }
    }

    setIsUploading(true);
    setUploadProgress(10);

    const newResults: R2UploadResult[] = [];
    const newUrls: string[] = [...uploadedUrls];

    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const arrayBuffer = await file.arrayBuffer();
        const base64String = Buffer.from(arrayBuffer).toString('base64');
        const res = await uploadToR2({
          base64String,
          fileName: file.name,
          contentType: file.type,
          folder,
        });

        if (res.success && res.url && res.key) {
          newResults.push({ key: res.key, url: res.url });
          newUrls.push(res.url);
        } else {
          throw new Error(res.error || `Failed to upload ${file.name}`);
        }

        setUploadProgress(Math.round(((i + 1) / fileArray.length) * 100));
      }

      setUploadedUrls(newUrls);
      toast.success(`Successfully uploaded ${newResults.length} file(s)`);

      if (onChange) onChange(newUrls);
      if (onUploadSuccess) onUploadSuccess(newResults);
    } catch (err: any) {
      console.error('R2 Upload Error:', err);
      const errMsg = err.message || 'File upload failed';
      toast.error(errMsg);
      if (onUploadError) onUploadError(errMsg);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveUrl = (indexToRemove: number) => {
    const updated = uploadedUrls.filter((_, idx) => idx !== indexToRemove);
    setUploadedUrls(updated);
    if (onChange) onChange(updated);
  };

  return (
    <div className={`space-y-4 w-full ${className}`}>
      {/* Upload Drag & Drop Dropzone Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`p-3 sm:p-4 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer flex flex-col items-center justify-center text-center space-y-1.5 relative overflow-hidden ${
          isDragging
            ? 'border-[#0F382C] bg-[#FFF0F2] scale-[0.99]'
            : 'border-pink-200 bg-white hover:border-[#D9777F] hover:bg-pink-50/40'
        } ${isUploading ? 'pointer-events-none opacity-80' : ''}`}
      >
        <input
          ref={fileInputRef}
          type='file'
          accept={accept}
          multiple={multiple && maxFiles > 1}
          onChange={handleFileChange}
          className='hidden'
        />

        <div className='w-9 h-9 rounded-xl bg-pink-50 border border-pink-100 text-[#D9777F] flex items-center justify-center shadow-2xs'>
          {isUploading ? (
            <Loader2 className='w-4 h-4 animate-spin text-[#0F382C]' />
          ) : (
            <UploadCloud className='w-4.5 h-4.5 text-[#0F382C]' />
          )}
        </div>

        <div className='space-y-0.5'>
          <p className='text-xs font-bold text-gray-800'>
            {isUploading ? 'Uploading to Cloudflare R2...' : 'Click or Drag & Drop to Upload'}
          </p>
          <p className='text-[10px] text-gray-400 font-medium'>
            Max {maxFiles} file(s) • Up to {maxFileSizeMB}MB each ({accept})
          </p>
        </div>

        {/* Upload Progress Bar */}
        {isUploading && (
          <div className='w-full max-w-xs bg-gray-100 rounded-full h-2 overflow-hidden border border-gray-200 mt-2'>
            <div
              className='bg-[#0F382C] h-full transition-all duration-300 rounded-full'
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* Uploaded Files Preview Grid */}
      {uploadedUrls.length > 0 && (
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1'>
          {uploadedUrls.map((url, index) => {
            const isImage = accept.includes('image') || /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(url);

            return (
              <div
                key={`${url}-${index}`}
                className='group relative rounded-2xl overflow-hidden border border-pink-100 bg-white p-2 shadow-2xs hover:shadow-md transition-all flex flex-col items-center'
              >
                {isImage ? (
                  <img
                    src={url}
                    alt={`uploaded-${index}`}
                    className='w-full h-24 object-cover rounded-xl border border-gray-100'
                  />
                ) : (
                  <div className='w-full h-24 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400'>
                    <File className='w-8 h-8 text-[#0F382C]' />
                  </div>
                )}

                <button
                  type='button'
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveUrl(index);
                  }}
                  className='absolute top-3 right-3 p-1.5 rounded-full bg-white/90 text-gray-500 hover:text-red-600 hover:bg-white shadow-md transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-10'
                  title='Remove File'
                >
                  <X className='w-3.5 h-3.5' />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
