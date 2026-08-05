import { useNavigate } from 'react-router-dom'
import { MessageSquare, RefreshCw, Share2 } from 'lucide-react'
import Button from '../ui/Button'
import toast from 'react-hot-toast'

export default function ReportActions({ analysisId }) {
  const navigate = useNavigate()

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied to clipboard.')
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Primary CTA */}
      <Button
        variant="accent"
        size="md"
        onClick={() => navigate(`/interview/${analysisId}`)}
      >
        <MessageSquare size={13} />
        Generate interview questions
      </Button>

      {/* Secondary */}
      <Button
        variant="outline"
        size="md"
        onClick={() => navigate('/analyze')}
      >
        <RefreshCw size={13} />
        New analysis
      </Button>

      <Button
        variant="ghost"
        size="md"
        onClick={handleCopyLink}
      >
        <Share2 size={13} />
        Copy link
      </Button>
    </div>
  )
}
