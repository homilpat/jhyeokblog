export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800/60 bg-[#0f111a] py-8">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-col">
          <span className="text-xl font-bold text-white tracking-tight mb-1">DevJournal</span>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} DevJournal. Built for developers.
          </p>
        </div>
        <div className="flex gap-6 text-sm font-medium text-slate-400">
          <a href="#" className="hover:text-white transition-colors">RSS Feed</a>
          <a href="#" className="hover:text-white transition-colors">Changelog</a>
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
        </div>
      </div>
    </footer>
  )
}
