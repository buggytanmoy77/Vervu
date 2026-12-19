import React, { useRef } from 'react';
import { UploadCloud, File, FileText, Image, Download, Trash2, X, Check } from 'lucide-react';
import { SharedFile } from '../../types/meeting';

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: SharedFile[];
  onUploadFile: (file: File) => void;
}

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isOpen,
  onClose,
  files,
  onUploadFile
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      onUploadFile(selected);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUploadFile(e.dataTransfer.files[0]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-base">Shared Interview Files</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Upload Drop Zone */}
        <div className="p-5 space-y-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-neutral-700 hover:border-indigo-500 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-neutral-950/50 hover:bg-neutral-800/20 transition group"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-full bg-indigo-950/60 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition mb-2">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-neutral-200">
              Click to upload or drag & drop documents
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Supports resumes, design specs, architecture diagrams (PNG, JPG, PDF, TXT)
            </p>
          </div>

          {/* Uploaded Files List */}
          <div>
            <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
              Shared In Session ({files.length})
            </h4>

            {files.length === 0 ? (
              <p className="text-xs text-neutral-600 text-center py-4 bg-neutral-950/30 rounded-xl border border-neutral-800/60">
                No files uploaded yet in this room.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {file.type.includes('image') ? (
                        <Image className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                      )}
                      <div className="truncate">
                        <p className="font-medium text-neutral-200 truncate">{file.name}</p>
                        <p className="text-[10px] text-neutral-500">
                          {formatFileSize(file.size)} • By {file.uploadedBy} at {file.uploadedAt}
                        </p>
                      </div>
                    </div>

                    {file.dataUrl && (
                      <a
                        href={file.dataUrl}
                        download={file.name}
                        className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition flex-shrink-0"
                        title="Download file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-neutral-800 bg-neutral-950/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-200 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
