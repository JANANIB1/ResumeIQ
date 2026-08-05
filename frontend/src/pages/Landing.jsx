import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Zap, BarChart2, MessageSquare } from 'lucide-react'

const FEATURES = [
  {
    icon: BarChart2,
    title: 'ATS Score',
    desc: 'Know exactly how your resume scores against automated screening systems before you apply.',
  },
  {
    icon: Zap,
    title: 'Placement Readiness',
    desc: 'Beyond keyword matching — a holistic read on whether you\'re actually ready for this role.',
  },
  {
    icon: CheckCircle2,
    title: 'Gap Analysis',
    desc: 'Matching skills, missing keywords, and the specific fixes that move your score.',
  },
  {
    icon: MessageSquare,
    title: 'Interview Prep',
    desc: 'Role-specific questions generated from your resume and the job description. Practice before you go in.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold">
          <span className="font-mono text-[var(--accent)] text-base font-bold">R</span>
          ResumeIQ
        </a>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="text-sm px-3 py-1.5 rounded-[6px] bg-[var(--text)] text-[var(--bg)]
                       font-medium hover:opacity-90 transition-opacity"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-3xl mx-auto px-6 py-24 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full
                          border border-[var(--border)] text-xs text-[var(--text-muted)]
                          bg-[var(--bg-surface)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)] inline-block" />
            Powered by Gemini 2.5 Flash
          </div>

          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
            Does your resume pass<br />
            <span className="text-[var(--text-muted)]">the first cut?</span>
          </h1>

          <p className="text-base text-[var(--text-muted)] max-w-xl mx-auto leading-relaxed">
            Upload your resume and a job description. Get an ATS score, gap analysis,
            and interview questions — in under 30 seconds.
          </p>

          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px]
                         bg-[var(--text)] text-[var(--bg)] text-sm font-medium
                         hover:opacity-90 transition-opacity"
            >
              Analyze your resume
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/login"
              className="text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              Sign in →
            </Link>
          </div>
        </section>

        {/* Score mockup — the signature element */}
        <section className="max-w-2xl mx-auto px-6 pb-20">
          <div className="card p-8 flex flex-col sm:flex-row items-center gap-8">
            {/* Ring score */}
            <div className="flex-shrink-0 flex flex-col items-center gap-2">
              <div className="relative">
                <svg width="96" height="96" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="40" fill="none"
                    stroke="var(--border-strong)" strokeWidth="4" />
                  <circle cx="48" cy="48" r="40" fill="none"
                    stroke="var(--accent)" strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 40 * 0.74} ${2 * Math.PI * 40}`}
                    strokeLinecap="round"
                    transform="rotate(-90 48 48)" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="score-display text-2xl font-semibold">74</span>
                </div>
              </div>
              <span className="text-2xs text-[var(--text-muted)] uppercase tracking-widest font-medium">ATS Score</span>
            </div>

            {/* Sample output */}
            <div className="flex-1 space-y-4 w-full">
              <div className="space-y-2">
                <p className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest">Matching skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {['React', 'TypeScript', 'Node.js', 'REST APIs', 'Git'].map(s => (
                    <span key={s} className="badge badge-success">{s}</span>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest">Missing keywords</p>
                <div className="flex flex-wrap gap-1.5">
                  {['Docker', 'CI/CD', 'PostgreSQL'].map(s => (
                    <span key={s} className="badge badge-warning">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features grid */}
        <section className="max-w-3xl mx-auto px-6 pb-24">
          <div className="grid sm:grid-cols-2 gap-4">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-5 space-y-2 hover:border-[var(--border-strong)] transition-colors">
                <Icon size={16} className="text-[var(--text-muted)]" />
                <p className="text-sm font-medium">{title}</p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] px-6 py-4 text-center">
        <p className="text-xs text-[var(--text-subtle)]">
          ResumeIQ — built with FastAPI, Supabase, and Gemini
        </p>
      </footer>
    </div>
  )
}
