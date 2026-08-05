import Navbar from './Navbar'

export default function PageShell({ children, className = '' }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className={`flex-1 max-w-5xl mx-auto w-full px-4 py-8 ${className}`}>
        {children}
      </main>
    </div>
  )
}
