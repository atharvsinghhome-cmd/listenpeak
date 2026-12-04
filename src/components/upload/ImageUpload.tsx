'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Image,
  FileText,
  Trash2,
  Download,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadedFile {
  id: string;
  file: File;
  preview: string;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
  url?: string;
  path?: string;
}

interface ImageUploadProps {
  onUploadComplete?: (files: UploadedFile[]) => void;
  onRemove?: (fileId: string) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  acceptedTypes?: string[];
  bucket?: 'avatars' | 'collection-artwork' | 'diary-images' | 'track-artwork';
  showPreview?: boolean;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
  label?: string;
  description?: string;
}

export function ImageUpload({
  onUploadComplete,
  onRemove,
  maxFiles = 1,
  maxSizeMB = 5,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  bucket = 'diary-images',
  showPreview = true,
  multiple = false,
  disabled = false,
  className = '',
  label,
  description,
}: ImageUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadedUrls = useRef<string[]>([]);

  const validateFile = (file: File): string | null => {
    if (!acceptedTypes.includes(file.type)) {
      return `File type ${file.type} is not allowed. Accepted: ${acceptedTypes.join(', ')}`;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `File size exceeds ${maxSizeMB}MB limit`;
    }
    return null;
  };

  const createPreview = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  };

  const addFiles = useCallback(async (newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    
    for (const file of fileArray) {
      if (files.length >= maxFiles) break;
      
      const error = validateFile(file);
      if (error) {
        // Could show toast notification here
        console.warn(`Skipping ${file.name}: ${error}`);
        continue;
      }

      const preview = await createPreview(file);
      const newFile: UploadedFile = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        file,
        preview,
        progress: 0,
        status: 'pending',
      };

      setFiles(prev => [...prev, newFile]);
    }
  }, [files.length, maxFiles]);

  const uploadFile = async (file: UploadedFile): Promise<UploadedFile> => {
    setFiles(prev => prev.map(f => f.id === file.id ? { ...f, status: 'uploading' as const } : f));

    try {
      const formData = new FormData();
      formData.append('file', file.file);
      formData.append('bucket', bucket);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      const data = await response.json();
      
      const uploadedFile: UploadedFile = {
        ...file,
        progress: 100,
        status: 'completed',
        url: data.url,
        path: data.path,
      };

      setFiles(prev => prev.map(f => f.id === file.id ? uploadedFile : f));
      uploadedUrls.current.push(data.url);
      
      return uploadedFile;
    } catch (error) {
      const failedFile: UploadedFile = {
        ...file,
        status: 'error',
        error: error instanceof Error ? error.message : 'Upload failed',
      };
      setFiles(prev => prev.map(f => f.id === file.id ? failedFile : f));
      return failedFile;
    }
  };

  const handleUploadAll = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    const results = await Promise.all(pendingFiles.map(uploadFile));
    
    const completed = results.filter(f => f.status === 'completed');
    if (completed.length > 0 && onUploadComplete) {
      onUploadComplete(completed);
    }
  };

  const removeFile = (id: string) => {
    const file = files.find(f => f.id === id);
    if (file?.url && uploadedUrls.current.includes(file.url)) {
      uploadedUrls.current = uploadedUrls.current.filter(u => u !== file.url);
    }
    setFiles(prev => prev.filter(f => f.id !== id));
    if (onRemove) onRemove(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!disabled && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
      e.target.value = ''; // Reset to allow same file selection
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const hasCompletedFiles = files.some(f => f.status === 'completed');
  const hasErrorFiles = files.some(f => f.status === 'error');

  return (
    <div className={cn('space-y-4', className)}>
      {/* Drop Zone / Upload Button */}
      <div
        className={cn(
          'relative rounded-2xl border-2 border-dashed transition-all duration-300',
          'flex flex-col items-center justify-center p-8 sm:p-12 text-center',
          disabled ? 'opacity-50 cursor-not-allowed' : '',
          isDragging
            ? 'border-accent bg-accent/5'
            : 'border-border hover:border-accent/50 hover:bg-card-hover'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={openFileDialog}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openFileDialog(); }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          multiple={multiple}
          max={maxFiles}
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={disabled || files.length >= maxFiles}
        />

        <Upload className="w-12 h-12 text-muted mx-auto mb-4 transition-colors" />
        
        <p className="text-body font-medium">
          {files.length > 0 && files.length < maxFiles
            ? `Add more files (${files.length}/${maxFiles})`
            : files.length >= maxFiles
            ? 'Maximum files reached'
            : label || 'Drag & drop or click to upload'}
        </p>
        
        {description && (
          <p className="text-body-sm text-muted mt-1 max-w-md mx-auto">{description}</p>
        )}

        {(hasCompletedFiles || hasErrorFiles) && (
          <div className="mt-4 flex items-center justify-center gap-2">
            {hasCompletedFiles && (
              <span className="badge-success">
                <CheckCircle className="w-3 h-3" />
                {files.filter(f => f.status === 'completed').length} uploaded
              </span>
            )}
            {hasErrorFiles && (
              <span className="badge-danger">
                <AlertCircle className="w-3 h-3" />
                {files.filter(f => f.status === 'error').length} failed
              </span>
            )}
          </div>
        )}
      </div>

      {/* File Previews */}
      <AnimatePresence>
        {showPreview && files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            {files.map((file) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={cn(
                  'flex items-center gap-4 p-3 rounded-xl bg-card-hover border border-border',
                  file.status === 'error' && 'border-red-500/30 bg-red-500/5'
                )}
              >
                {/* Thumbnail */}
                <div className="relative flex-shrink-0 w-12 h-12 rounded-xl overflow-hidden bg-card">
                  {file.preview.startsWith('data:') ? (
                    <img src={file.preview} alt={file.file.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted">
                      <FileText className="w-6 h-6" />
                    </div>
                  )}

                  {/* Status overlay */}
                  {file.status === 'uploading' && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                  {file.status === 'completed' && (
                    <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                  )}
                  {file.status === 'error' && (
                    <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-red-400" />
                    </div>
                  )}

                  {/* Progress ring for uploading */}
                  {file.status === 'uploading' && (
                    <svg className="absolute inset-0 -m-1" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        fill="none"
                        stroke="#2a2a3a"
                        strokeWidth="3"
                      />
                      <motion.circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="3"
                        strokeDasharray="97.4"
                        strokeDashoffset={97.4 - (file.progress / 100) * 97.4}
                        strokeLinecap="round"
                        transform="rotate(-90 18 18)"
                        initial={{ strokeDashoffset: 97.4 }}
                        animate={{ strokeDashoffset: 97.4 - (file.progress / 100) * 97.4 }}
                        transition={{ duration: 0.3 }}
                      />
                    </svg>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-body-sm font-medium truncate">{file.file.name}</p>
                  <p className="text-caption text-muted">
                    {(file.file.size / 1024 / 1024).toFixed(2)} MB • {file.file.type}
                  </p>
                  {file.status === 'uploading' && (
                    <div className="mt-1 h-1.5 bg-card rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-accent to-artist"
                        initial={{ width: 0 }}
                        animate={{ width: `${file.progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  )}
                  {file.status === 'error' && (
                    <p className="text-caption text-red-400 mt-1">{file.error}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {file.status === 'completed' && file.url && (
                    <>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl text-muted hover:text-accent hover:bg-card-hover transition-colors"
                        aria-label="Open image"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <a
                        href={file.url}
                        download
                        className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-card-hover transition-colors"
                        aria-label="Download"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </>
                  )}
                  <button
                    onClick={() => removeFile(file.id)}
                    disabled={file.status === 'uploading'}
                    className="p-2 rounded-xl text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                    aria-label="Remove file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Upload All Button */}
        {files.some(f => f.status === 'pending') && (
          <motion.button
            onClick={handleUploadAll}
            disabled={disabled}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="btn btn-primary w-full"
          >
            <Upload className="w-4 h-4" />
            Upload All ({files.filter(f => f.status === 'pending').length})
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

// Single file upload variant (for avatar, cover, etc.)
export function SingleImageUpload({
  value,
  onChange,
  onRemove,
  bucket = 'avatars',
  maxSizeMB = 2,
  label = 'Upload Image',
  description,
  disabled = false,
}: {
  value?: string;
  onChange?: (url: string) => void;
  onRemove?: () => void;
  bucket?: 'avatars' | 'collection-artwork' | 'diary-images' | 'track-artwork';
  maxSizeMB?: number;
  label?: string;
  description?: string;
  disabled?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(value || null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > (maxSizeMB || 2) * 1024 * 1024) {
      setError(`File size exceeds ${maxSizeMB}MB limit`);
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Invalid file type. Please upload JPEG, PNG, WebP, or GIF.');
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = (event) => setPreview(event.target?.result as string);
    reader.readAsDataURL(file);

    // Upload
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('bucket', bucket);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');
      
      const data = await response.json();
      setPreview(data.url);
      onChange?.(data.url);
    } catch {
      setError('Upload failed');
      setPreview(value || null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onChange?.('');
    onRemove?.();
  };

  return (
    <div className="space-y-3">
      <label className="label">{label}</label>
      
      <div className="relative">
        <div
          className={cn(
            'relative aspect-square w-32 sm:w-40 rounded-2xl overflow-hidden bg-card border-2 border-dashed',
            'flex items-center justify-center cursor-pointer transition-all duration-300',
            preview ? 'border-transparent' : 'border-border hover:border-accent/50',
            isUploading && 'opacity-50',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={disabled || isUploading}
          />

          {preview && !isUploading ? (
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          ) : isUploading ? (
            <div className="flex flex-col items-center justify-center gap-2 text-muted">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="text-body-sm">Uploading...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-muted">
              <Upload className="w-8 h-8" />
              <span className="text-body-sm text-center px-2">{label}</span>
            </div>
          )}

          {preview && !isUploading && !disabled && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleRemove(); }}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 flex items-center justify-center transition-colors"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {description && (
          <p className="text-body-sm text-muted text-center mt-2">{description}</p>
        )}
        {error && (
          <p className="text-caption text-red-400 text-center">{error}</p>
        )}
      </div>
    </div>
  );
}