import { useState } from 'react';
import { ArrowRight, Search, ShieldCheck } from 'lucide-react';
import type { ChecklistItem, PlatformId, PlatformInfo, SecurityGuide } from '../types/security';
import { QUICK_SEARCH_SUGGESTIONS } from '../utils/smartSearch';
import { PlatformIcon } from './PlatformIcon';

interface OverviewSectionProps {
  platforms: PlatformInfo[];
  guides: SecurityGuide[];
  checklist: ChecklistItem[];
  completedIds: Set<string>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onSelectPlatform: (platformId: PlatformId) => void;
  onJumpToChecklist: (platformId?: PlatformId) => void;
}

export function OverviewSection({
  platforms,
  guides,
  checklist,
  completedIds,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectPlatform,
  onJumpToChecklist,
}: OverviewSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const totalChecklist = checklist.length;
  const totalCompleted = checklist.filter((c) => completedIds.has(c.id)).length;
  const overallPercent = totalChecklist > 0 ? Math.round((totalCompleted / totalChecklist) * 100) : 0;

  return (
    <section id="tong-quan" className="pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Core message + Smart Search */}
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-sky-700 mb-3">
                Tài liệu chính thống từ Meta, TikTok &amp; X · Dành cho người dùng phổ thông
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.18] [text-wrap:balance] mb-4">
                Hiểu đúng bảo mật mạng xã hội, tự bảo vệ tài khoản trong 5 phút
              </h1>
              <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-2xl mb-7">
                Tra cứu nhanh các khái niệm dễ hiểu về xác thực 2 lớp, chống lừa đảo và quyền riêng tư trên Facebook, TikTok, Instagram, Threads và X. Mọi hướng dẫn đều kèm nguồn chính thức và danh sách tự kiểm tra cá nhân.
              </p>

              {/* Smart Search Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSearchSubmit(searchQuery);
                }}
                className="mb-4"
              >
                <label htmlFor="hero-smart-search" className="sr-only">
                  Tìm kiếm vấn đề bảo mật
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search
                      className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="hero-smart-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Nhập điều bạn đang lo lắng (vd: bị hack nick, bật 2FA, link lạ...)"
                      className="w-full h-12 pl-11 pr-4 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-12 px-5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-600"
                  >
                    <span>Tra cứu ngay</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </form>

              {/* Quick Search Suggestions */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-600">Gợi ý nhanh:</span>
                {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      onSearchChange(term);
                      onSearchSubmit(term);
                    }}
                    className="px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Quiet Summary Stats Strip inside Left Column bottom */}
            <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-3 gap-4">
              <div>
                <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {platforms.length}
                </div>
                <div className="text-xs sm:text-sm text-slate-600 mt-0.5">Nền tảng phổ biến</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {guides.length}
                </div>
                <div className="text-xs sm:text-sm text-slate-600 mt-0.5">Hướng dẫn chuẩn hóa</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-sky-700 font-mono tabular-nums">
                  {overallPercent}%
                </div>
                <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Checklist đã kiểm ({totalCompleted}/{totalChecklist})
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Editorial Visual */}
          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex flex-col">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_social_security_1796008373025.jpg"
                  alt="Minh họa người dùng kiểm tra cài đặt bảo mật trên điện thoại với lớp khiên bảo vệ"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-64 sm:h-72 lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-64 lg:h-full bg-gradient-to-br from-sky-50 via-white to-slate-100 flex flex-col items-center justify-center p-8 text-center">
                  <ShieldCheck className="w-14 h-14 text-sky-600 mb-3" aria-hidden="true" />
                  <p className="text-base font-semibold text-slate-900">
                    An toàn mạng xã hội cho mọi người
                  </p>
                  <p className="text-sm text-slate-600 mt-1">
                    Kiểm tra bảo mật định kỳ để tránh mất tài khoản và lộ thông tin.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 5-Platform Visual Overview Strip */}
        <div className="mt-10 pt-8 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Tổng quan bảo mật theo từng nền tảng
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Chọn một mạng xã hội để xem ngay các hướng dẫn trọng tâm và tình trạng kiểm tra của bạn.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpToChecklist()}
              className="text-sm font-semibold text-sky-700 hover:text-sky-800 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              Mở toàn bộ Checklist cá nhân
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {platforms.map((platform) => {
              const platformGuides = guides.filter((g) => g.platformId === platform.id);
              const platformChecklist = checklist.filter((c) => c.platformId === platform.id);
              const platformDone = platformChecklist.filter((c) => completedIds.has(c.id)).length;
              const pct =
                platformChecklist.length > 0
                  ? Math.round((platformDone / platformChecklist.length) * 100)
                  : 0;

              return (
                <div
                  key={platform.id}
                  className="bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-sky-300 rounded-xl p-4 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <PlatformIcon platformId={platform.id} className="w-7 h-7 shrink-0" />
                        <h3 className="font-bold text-slate-900 text-base">{platform.name}</h3>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {platformGuides.length} bài
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                      {platform.tagline}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-600 font-medium">Tự kiểm tra</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {platformDone}/{platformChecklist.length} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden mb-3.5">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pct === 100 ? 'bg-emerald-600' : 'bg-sky-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => onSelectPlatform(platform.id)}
                        className="text-sky-700 hover:text-sky-800 hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
                      >
                        Xem hướng dẫn
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToChecklist(platform.id)}
                        className="text-slate-600 hover:text-slate-900 hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
                      >
                        Kiểm tra
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
