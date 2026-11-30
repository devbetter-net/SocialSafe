interface TopBarProps {
  onNavigate: (sectionId: string) => void;
}

export function TopBar({ onNavigate }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#tong-quan"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('tong-quan');
          }}
          className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          SocialSafe
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Điều hướng chính">
          <a
            href="#tong-quan"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('tong-quan');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tổng quan
          </a>
          <a
            href="#tra-cuu"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('tra-cuu');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tra cứu
          </a>
          <a
            href="#checklist"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('checklist');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Checklist
          </a>
          <a
            href="#thao-luan"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('thao-luan');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Thảo luận
          </a>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('checklist')}
            className="px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-600"
          >
            Kiểm tra ngay
          </button>
        </div>
      </div>
    </header>
  );
}
