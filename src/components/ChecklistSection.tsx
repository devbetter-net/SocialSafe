import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCopy,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { ChecklistItem, PlatformId, PlatformInfo, SecurityGuide } from '../types/security';
import { PlatformIcon } from './PlatformIcon';

interface ChecklistSectionProps {
  platforms: PlatformInfo[];
  checklist: ChecklistItem[];
  guides: SecurityGuide[];
  completedIds: Set<string>;
  activePlatformFilter: PlatformId | 'all';
  onPlatformFilterChange: (platformId: PlatformId | 'all') => void;
  onToggleItem: (id: string) => void;
  onResetAll: () => void;
  onOpenGuide: (guide: SecurityGuide) => void;
}

export function ChecklistSection({
  platforms,
  checklist,
  guides,
  completedIds,
  activePlatformFilter,
  onPlatformFilterChange,
  onToggleItem,
  onResetAll,
  onOpenGuide,
}: ChecklistSectionProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [visualFailed, setVisualFailed] = useState(false);

  const platformMap = useMemo(() => {
    const map = new Map<PlatformId, PlatformInfo>();
    for (const p of platforms) map.set(p.id, p);
    return map;
  }, [platforms]);

  const guideMap = useMemo(() => {
    const map = new Map<string, SecurityGuide>();
    for (const g of guides) map.set(g.id, g);
    return map;
  }, [guides]);

  const filteredItems = useMemo(() => {
    return checklist.filter((item) => {
      if (activePlatformFilter !== 'all' && item.platformId !== activePlatformFilter) return false;
      const done = completedIds.has(item.id);
      if (statusFilter === 'pending' && done) return false;
      if (statusFilter === 'done' && !done) return false;
      return true;
    });
  }, [checklist, activePlatformFilter, statusFilter, completedIds]);

  const scopedTotal = useMemo(
    () =>
      checklist.filter((i) => activePlatformFilter === 'all' || i.platformId === activePlatformFilter)
        .length,
    [checklist, activePlatformFilter]
  );

  const scopedDone = useMemo(
    () =>
      checklist.filter(
        (i) =>
          (activePlatformFilter === 'all' || i.platformId === activePlatformFilter) &&
          completedIds.has(i.id)
      ).length,
    [checklist, activePlatformFilter, completedIds]
  );

  const requiredRemaining = useMemo(
    () =>
      checklist.filter(
        (i) =>
          (activePlatformFilter === 'all' || i.platformId === activePlatformFilter) &&
          i.importance === 'required' &&
          !completedIds.has(i.id)
      ).length,
    [checklist, activePlatformFilter, completedIds]
  );

  const progressPct = scopedTotal > 0 ? Math.round((scopedDone / scopedTotal) * 100) : 0;

  const handleCopySummary = async () => {
    const lines = [
      `Báo cáo tự kiểm tra bảo mật SocialSafe (${scopedDone}/${scopedTotal} mục - ${progressPct}%)`,
      ...platforms.map((p) => {
        const items = checklist.filter((c) => c.platformId === p.id);
        const done = items.filter((c) => completedIds.has(c.id)).length;
        return `- ${p.name}: ${done}/${items.length} mục đã bật`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      setCopiedNotice(false);
    }
  };

  return (
    <section id="checklist" className="py-12 sm:py-16 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Summary Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-8">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  Checklist tự kiểm tra bảo mật cá nhân
                </h2>
                <span className="text-sm font-mono tabular-nums font-bold text-sky-700">
                  {scopedDone}/{scopedTotal} mục ({progressPct}%)
                </span>
              </div>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
                Đánh dấu từng bước bạn đã thiết lập trên điện thoại. Trạng thái được lưu riêng trên trình duyệt của bạn, không gửi dữ liệu ra ngoài.
              </p>

              {/* Progress Bar */}
              <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    progressPct === 100 ? 'bg-emerald-600' : 'bg-sky-600'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Explicit Status Text (No Hue-Only Signaling) */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                {progressPct === 100 ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Tuyệt vời! Bạn đã hoàn tất toàn bộ mục kiểm tra trong phạm vi này.
                  </span>
                ) : requiredRemaining > 0 ? (
                  <span className="font-semibold text-red-700">
                    Còn {requiredRemaining} mục bắt buộc quan trọng chưa bật
                  </span>
                ) : (
                  <span className="font-semibold text-amber-700">
                    Các mục bắt buộc đã xong — hãy kiểm tra thêm các mục khuyến nghị
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                {copiedNotice ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">Đã sao chép kết quả</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                    <span>Sao chép tóm tắt kiểm tra</span>
                  </>
                )}
              </button>

              {completedIds.size > 0 && (
                <button
                  type="button"
                  onClick={onResetAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đặt lại tất cả</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex">
            {!visualFailed ? (
              <img
                src="/src/assets/images/checklist_audit_visual_1796008372030.jpg"
                alt="Minh họa bảng kiểm tra bảo mật cá nhân với dấu tích hoàn thành"
                referrerPolicy="no-referrer"
                onError={() => setVisualFailed(true)}
                className="w-full h-52 lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-52 lg:h-full bg-gradient-to-br from-sky-50 to-slate-100 flex flex-col items-center justify-center p-6 text-center">
                <ShieldCheck className="w-12 h-12 text-sky-600 mb-2" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-900">Tự kiểm tra định kỳ mỗi 3 tháng</p>
              </div>
            )}
          </div>
        </div>

        {/* Platform & Completion Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onPlatformFilterChange('all')}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePlatformFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({checklist.length})
            </button>
            {platforms.map((p) => {
              const items = checklist.filter((c) => c.platformId === p.id);
              const done = items.filter((c) => completedIds.has(c.id)).length;
              const active = activePlatformFilter === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onPlatformFilterChange(p.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PlatformIcon platformId={p.id} className="w-3.5 h-3.5 shrink-0" />
                  <span>{p.name}</span>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {done}/{items.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'pending', label: 'Chưa bật' },
                { id: 'done', label: 'Đã bật' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Checklist Items */}
        {filteredItems.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-8 text-center bg-slate-50">
            <p className="text-sm font-semibold text-slate-900">
              Không có mục nào trong trạng thái đã chọn.
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="mt-3 text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
            >
              Xem toàn bộ mục kiểm tra
            </button>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-white overflow-hidden">
            {filteredItems.map((item) => {
              const checked = completedIds.has(item.id);
              const platform = platformMap.get(item.platformId);
              const linkedGuide = guideMap.get(item.guideId);

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                    checked ? 'bg-emerald-50/35' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      aria-label={item.title}
                      onClick={() => onToggleItem(item.id)}
                      className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                        checked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-300 hover:border-sky-600'
                      }`}
                    >
                      {checked && <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                        <PlatformIcon platformId={item.platformId} className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-semibold text-slate-700">{platform?.name}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            item.importance === 'required' ? 'text-red-700' : 'text-amber-700'
                          }`}
                        >
                          {item.importance === 'required' ? 'Bắt buộc' : 'Khuyến nghị'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={checked ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                          {checked ? 'Đã bật' : 'Chưa kiểm tra'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleItem(item.id)}
                        className={`text-left text-sm sm:text-base font-semibold leading-snug cursor-pointer ${
                          checked ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </button>

                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        {item.impactNote}
                      </p>
                      <p className="text-xs text-slate-500 mt-1.5">
                        <span className="font-semibold text-slate-700">Đường dẫn nhanh:</span>{' '}
                        {item.howToCheck}
                      </p>
                    </div>
                  </div>

                  {linkedGuide && (
                    <button
                      type="button"
                      onClick={() => onOpenGuide(linkedGuide)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Xem hướng dẫn</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
