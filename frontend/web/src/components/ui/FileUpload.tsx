import React, { useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface UploadedFileItem {
  id: string;
  name: string;
  size: string;
  type: string;
}

interface FileUploadProps {
  label?: string;
  accept?: string;
  multiple?: boolean;
  files: UploadedFileItem[];
  onChange: (files: UploadedFileItem[]) => void;
  helperText?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  label,
  accept,
  multiple = true,
  files,
  onChange,
  helperText = 'PDF, DOCX, PNG, JPG, or ZIP files supported',
}) => {
  const [dragging, setDragging] = useState(false);

  const processFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const mapped: UploadedFileItem[] = Array.from(fileList).map((f) => {
      const kb = Math.max(1, Math.round(f.size / 1024));
      return {
        id: `UP-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: f.name,
        size: kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
        type: f.type || 'application/octet-stream',
      };
    });
    onChange(multiple ? [...files, ...mapped] : mapped.slice(0, 1));
  };

  const removeFile = (id: string) => {
    onChange(files.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>
      )}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFiles(e.dataTransfer.files);
        }}
        className={cn(
          'flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed cursor-pointer transition-all text-center',
          dragging
            ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/40'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 hover:border-brand-400'
        )}
      >
        <Upload className="w-6 h-6 text-brand-500" />
        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
          Drag &amp; drop files here, or click to browse
        </p>
        <p className="text-[11px] text-slate-400">{helperText}</p>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
      </label>

      {files.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {files.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-brand-500 shrink-0" />
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{f.name}</span>
                <span className="text-slate-400 shrink-0">({f.size})</span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(f.id)}
                className="p-1 text-slate-400 hover:text-rose-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
