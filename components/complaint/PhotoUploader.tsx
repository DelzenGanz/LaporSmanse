'use client';

import { useState, useRef, useCallback } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import { validateFile, MAX_FILES } from '@/lib/utils/uploadPhoto';

interface PhotoUploaderProps {
  onFilesChange: (files: File[]) => void;
  maxFiles?: number;
}

export default function PhotoUploader({ onFilesChange, maxFiles = MAX_FILES }: PhotoUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((newFiles: File[]) => {
    setError(null);
    const totalFiles = files.length + newFiles.length;

    if (totalFiles > maxFiles) {
      setError(`Maksimal ${maxFiles} foto yang diizinkan.`);
      return;
    }

    const validFiles: File[] = [];
    const validPreviews: string[] = [];

    for (const file of newFiles) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
      validFiles.push(file);
      validPreviews.push(URL.createObjectURL(file));
    }

    const updatedFiles = [...files, ...validFiles];
    const updatedPreviews = [...previews, ...validPreviews];
    
    setFiles(updatedFiles);
    setPreviews(updatedPreviews);
    onFilesChange(updatedFiles);
  }, [files, previews, maxFiles, onFilesChange]);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const removePhoto = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    const updatedPreviews = previews.filter((_, i) => i !== index);
    
    // Revoke object URL to prevent memory leaks
    URL.revokeObjectURL(previews[index]);

    setFiles(updatedFiles);
    setPreviews(updatedPreviews);
    onFilesChange(updatedFiles);
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      {files.length < maxFiles && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200
            flex flex-col items-center justify-center gap-3
            ${isDragging 
              ? 'border-tan bg-tan/5' 
              : 'border-stone-200 bg-surface hover:border-tan/50 hover:bg-cream/50'
            }
          `}
        >
          <div className="p-3 bg-cream rounded-full">
            <UploadCloud className="w-6 h-6 text-muted" />
          </div>
          <div>
            <p className="text-sm font-medium text-ink">
              Klik atau tarik foto ke area ini
            </p>
            <p className="text-xs text-muted mt-1">
              JPG, PNG, atau WebP (Max. 5MB)
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                handleFiles(Array.from(e.target.files));
              }
              // Reset input value so same file can be selected again
              e.target.value = '';
            }}
          />
        </div>
      )}

      {/* Error Message */}
      {error && (
        <p className="text-sm text-status-rejected font-medium">{error}</p>
      )}

      {/* Previews */}
      {previews.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {previews.map((preview, index) => (
            <div key={preview} className="relative group aspect-square rounded-lg overflow-hidden border border-stone-100 bg-stone-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePhoto(index);
                  }}
                  className="p-1.5 bg-surface text-status-rejected rounded-lg hover:scale-105 transition-transform"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          
          {/* Add more placeholder */}
          {files.length < maxFiles && files.length > 0 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-lg border-2 border-dashed border-stone-200 flex flex-col items-center justify-center gap-2 text-muted hover:border-tan/50 hover:bg-cream/50 transition-colors"
            >
              <ImageIcon className="w-5 h-5" />
              <span className="text-xs font-medium">Tambah</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
