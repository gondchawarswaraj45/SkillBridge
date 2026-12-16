import React, { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FileCode2,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { WorkspaceShell, triggerTextDownload, useWorkspaceScope } from '@/pages/workspace/WorkspaceShell';
import { useApp, WorkspaceFile } from '@/context/AppContext';
import { cn } from '@/utils/cn';

const FILE_CATEGORIES = [
  'ALL',
  'Deliverable',
  'Architecture',
  'Database',
  'Design System',
  'Source Code',
  'Images',
  'Documents',
] as const;

export const ProjectFilesView: React.FC = () => {
  const { workspaceFiles, uploadWorkspaceFile, deleteWorkspaceFile } = useApp();
  const { contract } = useWorkspaceScope();

  const [categoryFilter, setCategoryFilter] = useState<(typeof FILE_CATEGORIES)[number]>('ALL');
  const [uploadCategory, setUploadCategory] = useState('Deliverable');
  const [previewFile, setPreviewFile] = useState<WorkspaceFile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkspaceFile | null>(null);

  const contractFiles = useMemo(() => {
    const owned = workspaceFiles.filter((f) => f.contractId === contract.id);
    const list = owned.length > 0 ? owned : workspaceFiles;
    return categoryFilter === 'ALL'
      ? list
      : list.filter((f) => f.category.toLowerCase() === categoryFilter.toLowerCase());
  }, [workspaceFiles, contract.id, categoryFilter]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    uploadWorkspaceFile(contract.id, file.name, sizeLabel, uploadCategory);
    e.target.value = '';
  };

  const fileIcon = (cat: string) => {
    const lower = cat.toLowerCase();
    if (lower.includes('image')) return <ImageIcon className="w-5 h-5 text-accent-500" />;
    if (lower.includes('code') || lower.includes('database')) {
      return <FileCode2 className="w-5 h-5 text-emerald-500" />;
    }
    return <FileText className="w-5 h-5 text-brand-500" />;
  };

  return (
    <WorkspaceShell activeSection="files">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-brand-500" /> Shared Project Files Vault
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Encrypted project documents, source archives, design assets, and milestone deliverables.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="Deliverable">Deliverable</option>
              <option value="Documents">Documents</option>
              <option value="Source Code">Source Code</option>
              <option value="Images">Images</option>
              <option value="Architecture">Architecture</option>
            </select>
            <label className="cursor-pointer">
              <input type="file" className="hidden" onChange={handleUpload} />
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-soft-sm transition-colors">
                <Upload className="w-4 h-4" /> Upload File
              </span>
            </label>
          </div>
        </div>

        <Card className="p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-bold transition-colors',
                  categoryFilter === cat
                    ? 'bg-brand-500 text-white shadow-soft-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                )}
              >
                {cat === 'ALL' ? 'All Files' : cat}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Vault AES-256 Protected
          </span>
        </Card>

        {contractFiles.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="w-6 h-6" />}
            title="No files in this category"
            description="Upload technical documentation, assets, or milestone deliverables using the button above."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contractFiles.map((file) => (
              <Card key={file.id} className="p-5 flex flex-col justify-between space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {fileIcon(file.category)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                      {file.name}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {file.size} · Uploaded {file.uploadedAt}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <Badge variant="outline" size="sm">{file.category}</Badge>
                      <span className="text-[11px] text-slate-400 truncate">by {file.uploadedBy}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Button variant="ghost" size="sm" onClick={() => setPreviewFile(file)} className="gap-1">
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      triggerTextDownload(
                        file.name,
                        `SkillBridge Workspace File\nFile: ${file.name}\nCategory: ${file.category}\nUploaded by: ${file.uploadedBy}\nDate: ${file.uploadedAt}`
                      )
                    }
                    className="gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </Button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(file)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    title="Delete file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(previewFile)}
        onClose={() => setPreviewFile(null)}
        title={previewFile?.name || 'File Preview'}
      >
        {previewFile && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Category</span>
                <Badge variant="primary" size="sm">{previewFile.category}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">File Size</span>
                <span className="font-bold text-slate-900 dark:text-white">{previewFile.size}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Uploaded By</span>
                <span className="font-bold text-slate-900 dark:text-white">{previewFile.uploadedBy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Timestamp</span>
                <span className="font-bold text-slate-900 dark:text-white">{previewFile.uploadedAt}</span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 text-slate-200 font-mono text-[11px] leading-relaxed">
              // Encrypted Artifact Metadata Preview<br />
              artifact_id: {previewFile.id}<br />
              contract_ref: CONTRACT-{previewFile.contractId}<br />
              integrity_status: VERIFIED_CHECKSUM
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPreviewFile(null)}>Close</Button>
              <Button
                variant="primary"
                onClick={() =>
                  triggerTextDownload(previewFile.name, `SkillBridge Asset: ${previewFile.name}`)
                }
                className="gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download Copy
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Workspace File?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}" from the project files vault?`
            : ''
        }
        confirmLabel="Delete File"
        onConfirm={() => {
          if (deleteTarget) {
            deleteWorkspaceFile(deleteTarget.id, contract.id);
            setDeleteTarget(null);
          }
        }}
      />
    </WorkspaceShell>
  );
};
