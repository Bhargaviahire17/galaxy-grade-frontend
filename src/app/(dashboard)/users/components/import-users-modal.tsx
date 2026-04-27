'use client';

import { useRef, useState } from 'react';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { userApi } from '@/services/user.service';
import { useUsersStore } from '@/stores/users.store';
import {
  Upload, FileText, CheckCircle, AlertCircle, Loader2, Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CreateUserResponse } from '@/services/user.service';

interface ImportUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_CSV = `name,email,role,managerId
Jane Smith,jane@company.com,EMPLOYEE,
John Doe,john@company.com,LEAD,
Alice Head,alice@company.com,HEAD,`;

function downloadSample() {
  const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'users-template.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function ImportUsersModal({ isOpen, onClose }: ImportUsersModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<{
    results: CreateUserResponse[];
    errors: string[];
  } | null>(null);

  const refreshUsers = useUsersStore((s) => s.refreshUsers);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file || isUploading) return;
    setIsUploading(true);
    const res = await userApi.uploadCsv(file);
    setIsUploading(false);

    if (res.error) {
      setResult({ results: [], errors: [res.error] });
      return;
    }

    setResult(res.data!);
    if (res.data && res.data.results.length > 0) {
      refreshUsers();
    }
  };

  const handleClose = () => {
    setFile(null);
    setResult(null);
    if (fileRef.current) fileRef.current.value = '';
    onClose();
  };

  const hasResults = result !== null;
  const successCount = result?.results.length ?? 0;
  const errorCount = result?.errors.length ?? 0;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col bg-[rgba(17,24,39,0.95)] border border-[rgba(99,102,241,0.2)] backdrop-blur-xl p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-white/10">
          <DialogTitle className="gradient-text text-xl">Import Users</DialogTitle>
          <DialogDescription className="text-muted-foreground mt-1">
            Upload a CSV file to create multiple users at once
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="flex-1 overflow-y-auto space-y-4 py-6 px-6 min-h-0">
          {/* Template download */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-white/[0.03] border border-white/10">
            <div className="flex items-center gap-2 text-sm text-[#90A1B9]">
              <FileText className="h-4 w-4" />
              <span>CSV format: <code className="text-[#7C86FF]">name, email, role, managerId</code></span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={downloadSample}
              className="text-[#6366F1] hover:text-[#7C86FF] hover:bg-[#6366F1]/10 h-7 px-2 text-xs"
            >
              <Download className="h-3 w-3 mr-1" />
              Template
            </Button>
          </div>

          {/* File picker */}
          <div
            onClick={() => fileRef.current?.click()}
            className={cn(
              'flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors',
              file
                ? 'border-[#6366F1]/50 bg-[#6366F1]/5'
                : 'border-[#314158] hover:border-[#6366F1]/40 hover:bg-white/[0.02]',
            )}
          >
            <Upload className={cn('h-8 w-8', file ? 'text-[#6366F1]' : 'text-[#62748E]')} />
            {file ? (
              <p className="text-sm font-medium text-white">{file.name}</p>
            ) : (
              <>
                <p className="text-sm font-medium text-[#90A1B9]">Click to select CSV file</p>
                <p className="text-xs text-[#62748E]">Max 5MB</p>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={handleFile}
            />
          </div>

          {/* Results */}
          {hasResults && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs text-emerald-400/70">Created</p>
                    <p className="text-lg font-bold text-emerald-400">{successCount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                  <div>
                    <p className="text-xs text-red-400/70">Failed</p>
                    <p className="text-lg font-bold text-red-400">{errorCount}</p>
                  </div>
                </div>
              </div>

              {/* Credentials list */}
              {successCount > 0 && (
                <div className="rounded-lg border border-white/10 bg-white/[0.02] divide-y divide-white/5 max-h-48 overflow-y-auto">
                  {result!.results.map((r, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">{r.user.name}</p>
                        <p className="text-xs text-[#62748E] truncate">{r.user.email}</p>
                      </div>
                      <code className="text-xs font-mono text-[#7C86FF] shrink-0 bg-[#6366F1]/10 px-2 py-0.5 rounded">
                        {r.tempPassword}
                      </code>
                    </div>
                  ))}
                </div>
              )}

              {/* Errors list */}
              {errorCount > 0 && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 divide-y divide-red-500/10 max-h-32 overflow-y-auto">
                  {result!.errors.map((e, i) => (
                    <p key={i} className="px-3 py-2 text-xs text-red-400">{e}</p>
                  ))}
                </div>
              )}

              {successCount > 0 && (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-400">
                    Save these passwords — they will not be shown again.
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogBody>

        <DialogFooter className="px-6 py-4 border-t border-white/10 gap-3">
          <Button
            variant="outline"
            onClick={handleClose}
            className="border-[#314158] hover:border-[#6366F1]/50 hover:bg-white/5"
          >
            {hasResults ? 'Close' : 'Cancel'}
          </Button>
          {!hasResults && (
            <Button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className={cn(
                'bg-[#6366F1] hover:bg-[#5558E3] text-white',
                (!file || isUploading) && 'opacity-50 cursor-not-allowed',
              )}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
