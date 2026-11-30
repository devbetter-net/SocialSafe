import { useEffect } from 'react';
import { CheckCircle2, Circle, ExternalLink, MessageSquare, ShieldAlert, X } from 'lucide-react';
import type { CategoryInfo, ChecklistItem, PlatformInfo, SecurityGuide } from '../types/security';
import { PlatformIcon } from './PlatformIcon';

interface GuideDetailDrawerProps {
  guide: SecurityGuide | null;
  platform?: PlatformInfo;
  category?: CategoryInfo;
  linkedChecklist?: ChecklistItem;
  isChecklistDone: boolean;
  onToggleChecklist: (id: string) => void;
  onClose: () => void;
  onJumpToComments: (platformId: SecurityGuide['platformId']) => void;
}

const PRIORITY_TEXT: Record<SecurityGuide['priority'], { label: string; className: string }> = {
  essential: { label: 'Ưu tiên thiết yếu', className: 'text-red-700' },
  recommended: { label: 'Nên thiết lập', className: 'text-amber-700' },
  advanced: { label: 'Nâng cao', className: 'text-slate-700' },
};

export function GuideDetailDrawer({
  guide,
  platform,
  category,
  linkedChecklist,
  isChecklistDone,
  onToggleChecklist,
  onClose,
  onJumpToComments,
}: GuideDetailDrawerProps) {
  useEffect(() => {
    if (!guide) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [guide, onClose]);

  if (!guide) return null;

  const priorityMeta = PRIORITY_TEXT[guide.priority];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <PlatformIcon platformId={guide.platformId} className="w-6 h-6 shrink-0" />
            <div className="text-xs text-slate-600 truncate">
              <span className="font-semibold text-slate-900">{platform?.name}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{category?.name}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className={`font-semibold ${priorityMeta.className}`}>{priorityMeta.label}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết hướng dẫn"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 sm:p-8 space-y-7 flex-1">
          <div>
            <h2 id="guide-drawer-title" className="text-2xl font-bold text-slate-900 leading-snug mb-3">
              {guide.title}
            </h2>
            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200/80">
              <p className="text-xs font-semibold text-sky-800 mb-1">Hiểu nhanh trong 30 giây</p>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                {guide.quickSummary}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">Vì sao người dùng phổ thông cần chú ý?</h3>
            <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">{guide.whyItMatters}</p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tình huống thực tế thường gặp</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{guide.realWorldExample}</p>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">Các bước thực hiện từng bước</h3>
            <ol className="space-y-3">
              {guide.steps.map((step, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200"
                >
                  <span className="w-6 h-6 rounded-md bg-sky-600 text-white text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="text-sm text-slate-800 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Linked Checklist Quick Action */}
          {linkedChecklist && (
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Mục tự kiểm tra liên quan
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isChecklistDone ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {isChecklistDone ? 'Đã hoàn thành' : 'Chưa đánh dấu'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onToggleChecklist(linkedChecklist.id)}
                className="w-full flex items-start gap-3 text-left p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
              >
                {isChecklistDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-900">{linkedChecklist.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{linkedChecklist.impactNote}</p>
                </div>
              </button>
            </div>
          )}

          {/* Authoritative Sources */}
          <div className="space-y-2.5 pt-2 border-t border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Tài liệu chính thống tham khảo</h3>
            <ul className="space-y-2">
              {guide.sources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-sky-700 group-hover:underline truncate">
                        {src.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{src.publisher}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-sky-600 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToComments(guide.platformId);
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Hỏi đáp qua Facebook về {platform?.name}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Đóng lại
          </button>
        </div>
      </div>
    </div>
  );
}
