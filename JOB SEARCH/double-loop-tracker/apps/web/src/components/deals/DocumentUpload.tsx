'use client';

import { useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatDate, formatRelativeTime, formatCurrency, cn } from '@/lib/utils';
import { Document, DocumentCategory, DOCUMENT_CATEGORY_LABELS } from '@/lib/types';

interface DocumentUploadProps {
  dealId: string;
  documents: Document[];
  onUpload: () => void;
  onDelete: (docId: string) => void;
}

const CATEGORIES: { value: DocumentCategory; label: string }[] = [
  { value: 'submission', label: 'Submission Pack' },
  { value: 'supporting', label: 'Supporting Docs' },
  { value: 'correspondence', label: 'Correspondence' },
  { value: 'endorsement', label: 'Endorsement' },
  { value: 'other', label: 'Other' },
];

export function DocumentUpload({ dealId, documents, onUpload, onDelete }: DocumentUploadProps) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [category, setCategory] = useState<DocumentCategory>('supporting');
  const [dragActive, setDragActive] = useState(false);
  const supabase = createClient();

  const sanitizeFileName = (name: string): string => {
    // Remove path traversal attempts and sanitize
    return name
      .replace(/[\\/:*?"<>|]/g, '_')  // Replace invalid chars
      .replace(/\.\.+/g, '_')          // Prevent directory traversal
      .replace(/^\.+/, '')             // Remove leading dots
      .slice(0, 200);                  // Limit length
  };

  const handleFileSelect = useCallback(async (files: FileList) => {
    for (const file of Array.from(files)) {
      await uploadFile(file);
    }
  }, []);

  const uploadFile = async (file: File) => {
    const safeName = sanitizeFileName(file.name);
    setUploading(safeName);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('deal_id', dealId);
      formData.append('category', category);
      formData.append('safe_name', safeName);

      const response = await fetch('/api/documents', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');
      onUpload();
    } catch (err) {
      console.error('Upload failed:', err);
      alert(`Failed to upload ${safeName}`);
    } finally {
      setUploading(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return '🖼️';
    if (mimeType === 'application/pdf') return '📄';
    if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return '📊';
    return '📎';
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'border-2 border-dashed rounded-xl p-6 text-center transition-colors',
          dragActive
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'
        )}
      >
        <input
          type="file"
          multiple
          onChange={(e) => e.target.files && handleFileSelect(e.target.files)}
          className="hidden"
          id="file-upload"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="text-4xl mb-2" aria-hidden="true">📁</div>
          <p className="text-gray-600 dark:text-gray-300 mb-1">Drag & drop files here, or click to browse</p>
          <p className="text-sm text-gray-400 dark:text-gray-500">PDF, DOC, XLS, JPG, PNG • Max 50MB each</p>
        </label>
      </div>

      {/* Category Selector */}
      <div className="flex items-center gap-4 flex-wrap">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Category:</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as DocumentCategory)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 text-sm"
        >
          {CATEGORIES.map(cat => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
      </div>

      {/* Documents List */}
      {documents.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
            Documents ({documents.length})
            <span className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 rounded text-gray-600 dark:text-gray-400">
              {DOCUMENT_CATEGORY_LABELS[category]}
            </span>
          </h4>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <span className="text-2xl" aria-hidden="true">{getFileIcon(doc.mime_type)}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{doc.filename}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    <span>{DOCUMENT_CATEGORY_LABELS[doc.category]}</span>
                    <span>{formatSize(doc.size_bytes)}</span>
                    <span>{formatRelativeTime(doc.created_at)}</span>
                    {doc.uploader && (
                      <span>by {doc.uploader.full_name}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`/api/documents/download?path=${doc.storage_path}`}
                    className="p-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    title="Download"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </a>
                  <button
                    onClick={() => onDelete(doc.id)}
                    className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    title="Delete"
                    aria-label={`Delete ${doc.filename}`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {documents.length === 0 && !uploading && (
        <div className="text-center py-8 text-gray-400 dark:text-gray-500">
          <p>No documents uploaded yet</p>
          <p className="text-sm mt-1">Upload the first document to get started</p>
        </div>
      )}
    </div>
  );
}