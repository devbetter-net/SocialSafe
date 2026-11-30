import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Code2,
  Download,
  ExternalLink,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  CategoryId,
  CategoryInfo,
  PlatformId,
  PlatformInfo,
  PriorityLevel,
  SecurityGuide,
  SecurityKnowledgeBase,
} from '../types/security';
import { searchAndFilterGuides } from '../utils/smartSearch';
import { PlatformIcon } from './PlatformIcon';

interface KnowledgeExplorerProps {
  knowledgeBase: SecurityKnowledgeBase;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedPlatform: PlatformId | 'all';
  onSelectPlatform: (platformId: PlatformId | 'all') => void;
  onOpenGuide: (guide: SecurityGuide) => void;
}

const PRIORITY_LABELS: Record<PriorityLevel, { text: string; colorClass: string }> = {
  essential: { text: 'Thiết yếu', colorClass: 'text-red-700' },
  recommended: { text: 'Khuyến nghị', colorClass: 'text-amber-700' },
  advanced: { text: 'Nâng cao', colorClass: 'text-slate-600' },
};

export function KnowledgeExplorer({
  knowledgeBase,
  searchQuery,
  onSearchChange,
  selectedPlatform,
  onSelectPlatform,
  onOpenGuide,
}: KnowledgeExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<PriorityLevel | 'all'>('all');
  const [showJsonModal, setShowJsonModal] = useState(false);

  const platformMap = useMemo(() => {
    const map = new Map<PlatformId, PlatformInfo>();
    for (const p of knowledgeBase.platforms) map.set(p.id, p);
    return map;
  }, [knowledgeBase.platforms]);

  const categoryMap = useMemo(() => {
    const map = new Map<CategoryId, CategoryInfo>();
    for (const c of knowledgeBase.categories) map.set(c.id, c);
    return map;
  }, [knowledgeBase.categories]);

  const results = useMemo(() => {
    return searchAndFilterGuides(knowledgeBase.guides, {
      query: searchQuery,
      platformId: selectedPlatform,
      categoryId: selectedCategory,
      priority: selectedPriority,
      synonymGroups: knowledgeBase.synonymGroups,
    });
  }, [
    knowledgeBase.guides,
    knowledgeBase.synonymGroups,
    searchQuery,
    selectedPlatform,
    selectedCategory,
    selectedPriority,
  ]);

  const activePlatformInfo =
    selectedPlatform !== 'all' ? platformMap.get(selectedPlatform) : undefined;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedPlatform !== 'all' ||
    selectedCategory !== 'all' ||
    selectedPriority !== 'all';

  const handleResetFilters = () => {
    onSearchChange('');
    onSelectPlatform('all');
    setSelectedCategory('all');
    setSelectedPriority('all');
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(knowledgeBase, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'security-knowledge.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="tra-cuu" className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Tra cứu kiến thức &amp; hướng dẫn bảo mật
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              Tìm kiếm thông minh theo từ khóa đời thường (hỗ trợ tiếng Việt không dấu) và lọc nhanh theo từng nền tảng mạng xã hội.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowJsonModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Xem dữ liệu .JSON</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Tải .JSON</span>
            </button>
          </div>
        </div>

        {/* Search & Platform Controls Container */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-6 space-y-4">
          {/* Row 1: Search Input + Priority Select */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Tìm kiếm hướng dẫn bảo mật"
                placeholder="Tìm theo từ khóa: 2FA, mất nick, link giả, ẩn số điện thoại, chặn tin nhắn..."
                className="w-full h-11 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <label htmlFor="priority-filter" className="sr-only">
                Lọc theo mức độ ưu tiên
              </label>
              <select
                id="priority-filter"
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value as PriorityLevel | 'all')}
                className="h-11 px-3 text-sm text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 cursor-pointer"
              >
                <option value="all">Tất cả mức độ</option>
                <option value="essential">Ưu tiên thiết yếu</option>
                <option value="recommended">Nên thiết lập</option>
                <option value="advanced">Nâng cao</option>
              </select>
            </div>
          </div>

          {/* Row 2: Platform Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onSelectPlatform('all')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedPlatform === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả nền tảng
            </button>
            {knowledgeBase.platforms.map((platform) => {
              const active = selectedPlatform === platform.id;
              return (
                <button
                  key={platform.id}
                  type="button"
                  onClick={() => onSelectPlatform(platform.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PlatformIcon platformId={platform.id} className="w-4 h-4 shrink-0" />
                  <span>{platform.name}</span>
                </button>
              );
            })}
          </div>

          {/* Row 3: Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
            <span className="text-xs font-medium text-slate-500 mr-1">Nhóm chủ đề:</span>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tất cả chủ đề
            </button>
            {knowledgeBase.categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Platform Official Help Banner (Clean, hairline border, no border-l-4) */}
        {activePlatformInfo && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <PlatformIcon platformId={activePlatformInfo.id} className="w-9 h-9 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Trung tâm An toàn chính thức của {activePlatformInfo.name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  {activePlatformInfo.keyFocus}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={activePlatformInfo.securityCenterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Tài liệu bảo mật gốc</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {/* Results Meta Bar */}
        <div className="flex items-center justify-between gap-4 mb-4 text-sm text-slate-600">
          <div>
            Hiển thị{' '}
            <span className="font-mono tabular-nums font-bold text-slate-900">
              {results.length}
            </span>{' '}
            hướng dẫn phù hợp
            {searchQuery.trim() && (
              <span>
                {' '}
                cho từ khóa <strong className="text-slate-900">“{searchQuery.trim()}”</strong>
              </span>
            )}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs sm:text-sm font-semibold text-sky-700 hover:text-sky-800 hover:underline cursor-pointer whitespace-nowrap"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        {/* Results Grid or Empty State */}
        {results.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-base font-bold text-slate-900 mb-1.5">
              Không tìm thấy hướng dẫn khớp với bộ lọc hiện tại
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">
              Hãy thử từ khóa ngắn gọn hơn như “2FA”, “mật khẩu”, “lừa đảo” hoặc đặt lại bộ lọc nền tảng.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors cursor-pointer"
            >
              Hiển thị tất cả hướng dẫn
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.map(({ guide }) => {
              const platform = platformMap.get(guide.platformId);
              const category = categoryMap.get(guide.categoryId);
              const priority = PRIORITY_LABELS[guide.priority];

              return (
                <article
                  key={guide.id}
                  className="bg-white border border-slate-200 hover:border-sky-300 rounded-xl p-5 flex flex-col justify-between transition-colors"
                >
                  <div>
                    {/* Quiet unboxed metadata line (Zero-pill discipline) */}
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                      <PlatformIcon platformId={guide.platformId} className="w-4 h-4 shrink-0" />
                      <span className="font-semibold text-slate-700">{platform?.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{category?.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold shrink-0 ${priority.colorClass}`}>
                        {priority.text}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-[17px] font-bold text-slate-900 leading-snug mb-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenGuide(guide)}
                        className="text-left hover:text-sky-700 transition-colors cursor-pointer"
                      >
                        {guide.title}
                      </button>
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {guide.quickSummary}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 truncate">
                      Nguồn: {guide.sources[0]?.publisher}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenGuide(guide)}
                      className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Xem chi tiết</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* JSON Inspector Modal */}
      {showJsonModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="json-modal-title"
          onClick={() => setShowJsonModal(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 id="json-modal-title" className="text-base font-bold text-slate-900">
                  Cấu trúc tệp dữ liệu security-knowledge.json
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Phiên bản {knowledgeBase.version} · Cập nhật {knowledgeBase.lastUpdated} ·{' '}
                  {knowledgeBase.guides.length} hướng dẫn · {knowledgeBase.checklist.length} mục kiểm tra
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tải xuống</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowJsonModal(false)}
                  aria-label="Đóng cửa sổ JSON"
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <pre className="p-5 overflow-auto text-xs font-mono leading-relaxed text-slate-800 bg-slate-50 flex-1">
              {JSON.stringify(knowledgeBase, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}
