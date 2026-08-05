import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { FileText, X, Upload } from 'lucide-react'
import clsx from 'clsx'

export default function UploadZone({ file, onChange }) {
  const [error, setError] = useState(null)

  const onDrop = useCallback((accepted, rejected) => {
    setError(null)
    if (rejected.length > 0) {
      const reason = rejected[0].errors[0]?.code
      setError(
        reason === 'file-too-large'
          ? 'File exceeds 5 MB limit.'
          : 'Only PDF files are accepted.'
      )
      return
    }
    if (accepted[0]) onChange(accepted[0])
  }, [onChange])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
  })

  if (file) {
    return (
      <div className="flex items-center justify-between p-4 rounded-[6px]
                       border border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-8 w-8 rounded flex items-center justify-center
                          bg-[var(--bg-elevated)] flex-shrink-0">
            <FileText size={14} className="text-[var(--text-muted)]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{file.name}</p>
            <p className="text-xs text-[var(--text-muted)]">
              {(file.size / 1024).toFixed(0)} KB · PDF
            </p>
          </div>
        </div>
        <button
          onClick={() => onChange(null)}
          className="h-7 w-7 flex items-center justify-center rounded
                     text-[var(--text-muted)] hover:text-[var(--danger)]
                     hover:bg-[rgba(255,68,68,0.08)] transition-colors flex-shrink-0"
          aria-label="Remove file"
        >
          <X size={14} />
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <div
        {...getRootProps()}
        className={clsx(
          'relative flex flex-col items-center justify-center gap-3',
          'rounded-[6px] border-2 border-dashed p-10 cursor-pointer',
          'transition-colors text-center',
          isDragActive
            ? 'border-[var(--accent)] bg-[rgba(232,255,71,0.04)]'
            : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)]'
        )}
      >
        <input {...getInputProps()} />
        <div className="h-10 w-10 rounded-full border border-[var(--border)]
                        flex items-center justify-center bg-[var(--bg-elevated)]">
          <Upload size={16} className="text-[var(--text-muted)]" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">
            {isDragActive ? 'Drop it here' : 'Drop your resume here'}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            PDF only · max 5 MB ·{' '}
            <span className="underline underline-offset-2">browse files</span>
          </p>
        </div>
      </div>
      {error && (
        <p className="text-xs text-[var(--danger)] px-1">{error}</p>
      )}
    </div>
  )
}
