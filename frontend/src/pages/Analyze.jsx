import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import PageShell from '../components/layout/PageShell'
import UploadZone from '../components/analyzer/UploadZone'
import JDEditor from '../components/analyzer/JDEditor'
import Button from '../components/ui/Button'
import { useAnalyze } from '../hooks/useAnalyze'
import { Cpu } from 'lucide-react'

const STEPS = ['Upload resume', 'Paste job description', 'Analyze']

export default function Analyze() {
  const [file, setFile]       = useState(null)
  const [jd, setJd]           = useState('')
  const { analyze, loading }  = useAnalyze()
  const navigate              = useNavigate()

  const canSubmit = file && jd.trim().length >= 50 && !loading

  const handleSubmit = async () => {
    if (!canSubmit) return
    const result = await analyze(file, jd)
    if (result) {
      toast.success('Analysis complete.')
      navigate(`/results/${result.id}`)
    } else {
      toast.error('Analysis failed. Please try again.')
    }
  }

  return (
    <PageShell>
      <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
        {/* Page header */}
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">New analysis</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Upload your resume and paste the job description to get your ATS score.
          </p>
        </div>

        {/* Progress indicators */}
        <div className="flex items-center gap-2">
          {STEPS.map((step, i) => {
            const done = (i === 0 && file) || (i === 1 && jd.trim().length >= 50)
            const active = (i === 0 && !file) || (i === 1 && file && jd.trim().length < 50) || (i === 2 && canSubmit)
            return (
              <div key={step} className="flex items-center gap-2">
                <div className={`h-5 w-5 rounded-full border flex items-center justify-center text-2xs font-mono font-semibold transition-colors ${
                  done
                    ? 'bg-[var(--success)] border-[var(--success)] text-white'
                    : active
                    ? 'border-[var(--accent)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-subtle)]'
                }`}>
                  {done ? '✓' : i + 1}
                </div>
                <span className={`text-xs hidden sm:inline ${active ? 'text-[var(--text)]' : done ? 'text-[var(--text-muted)]' : 'text-[var(--text-subtle)]'}`}>
                  {step}
                </span>
                {i < STEPS.length - 1 && (
                  <div className="w-8 h-px bg-[var(--border)] mx-1" />
                )}
              </div>
            )
          })}
        </div>

        {/* Form */}
        <div className="space-y-6">
          <div className="card p-5 space-y-3">
            <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-widest">
              Resume
            </p>
            <UploadZone file={file} onChange={setFile} />
          </div>

          <div className="card p-5 space-y-3">
            <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-widest">
              Job description
            </p>
            <JDEditor value={jd} onChange={setJd} />
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[var(--text-muted)]">
            {!file && 'Upload a resume to continue.'}
            {file && jd.trim().length < 50 && 'Paste a job description to continue.'}
            {canSubmit && 'Ready — click Analyze.'}
          </p>
          <Button
            variant="accent"
            size="lg"
            onClick={handleSubmit}
            disabled={!canSubmit}
            loading={loading}
          >
            {loading ? (
              <>
                <Cpu size={14} />
                Analyzing…
              </>
            ) : 'Analyze resume'}
          </Button>
        </div>

        {/* Loading overlay message */}
        {loading && (
          <div className="card p-6 text-center space-y-3 animate-fade-in">
            <div className="flex justify-center">
              <span className="h-6 w-6 rounded-full border-2 border-[var(--border-strong)]
                               border-t-[var(--accent)] animate-spin-slow inline-block" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Running analysis</p>
              <p className="text-xs text-[var(--text-muted)]">
                Extracting text · scoring keywords · asking Gemini…
              </p>
              <p className="text-xs text-[var(--text-subtle)]">This takes 15–30 seconds.</p>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  )
}
