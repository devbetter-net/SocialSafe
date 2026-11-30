import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, MessageSquare, Settings2 } from 'lucide-react';
import type { PlatformId, PlatformInfo } from '../types/security';
import { PlatformIcon } from './PlatformIcon';

declare global {
  interface Window {
    FB?: {
      init: (params: { appId: string; autoLogAppEvents?: boolean; xfbml?: boolean; version: string }) => void;
      XFBML: {
        parse: (node?: HTMLElement | null) => void;
      };
    };
    fbAsyncInit?: () => void;
  }
}

interface FacebookCommentsSectionProps {
  platforms: PlatformInfo[];
  activeTopic: PlatformId | 'general';
  onTopicChange: (topic: PlatformId | 'general') => void;
}

const FB_APP_ID_STORAGE_KEY = 'khienso_facebook_app_id';

export function FacebookCommentsSection({
  platforms,
  activeTopic,
  onTopicChange,
}: FacebookCommentsSectionProps) {
  const envAppId = (import.meta.env.VITE_FACEBOOK_APP_ID as string | undefined)?.trim() || '';
  const [savedAppId, setSavedAppId] = useState<string>(() => {
    try {
      return localStorage.getItem(FB_APP_ID_STORAGE_KEY) || envAppId;
    } catch {
      return envAppId;
    }
  });
  const [inputAppId, setInputAppId] = useState<string>(savedAppId);
  const [showConfig, setShowConfig] = useState<boolean>(!savedAppId);
  const [sdkState, setSdkState] = useState<'idle' | 'loading' | 'ready' | 'blocked'>('idle');
  const [configError, setConfigError] = useState<string>('');
  const commentsContainerRef = useRef<HTMLDivElement | null>(null);

  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://socialsafe.example';
  const commentThreadUrl =
    activeTopic === 'general' ? `${originUrl}/#thao-luan` : `${originUrl}/#thao-luan-${activeTopic}`;

  // Load or re-parse Facebook Comments SDK whenever savedAppId or activeTopic changes
  useEffect(() => {
    if (!savedAppId) {
      setSdkState('idle');
      return;
    }

    let cancelled = false;
    setSdkState('loading');

    const parsePlugin = () => {
      if (cancelled) return;
      if (window.FB && commentsContainerRef.current) {
        try {
          window.FB.XFBML.parse(commentsContainerRef.current);
          setSdkState('ready');
        } catch {
          setSdkState('blocked');
        }
      }
    };

    if (window.FB) {
      parsePlugin();
      return;
    }

    window.fbAsyncInit = () => {
      if (!window.FB) return;
      window.FB.init({
        appId: savedAppId,
        autoLogAppEvents: false,
        xfbml: true,
        version: 'v21.0',
      });
      parsePlugin();
    };

    const existingScript = document.getElementById('facebook-jssdk');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://connect.facebook.net/vi_VN/sdk.js#xfbml=1&version=v21.0&appId=${encodeURIComponent(
      savedAppId
    )}`;

    script.onload = () => {
      if (!cancelled) {
        window.setTimeout(() => {
          if (window.FB) {
            parsePlugin();
          } else if (!cancelled) {
            setSdkState('blocked');
          }
        }, 600);
      }
    };

    script.onerror = () => {
      if (!cancelled) {
        setSdkState('blocked');
      }
    };

    document.body.appendChild(script);

    const timeout = window.setTimeout(() => {
      if (!cancelled && !window.FB) {
        setSdkState('blocked');
      }
    }, 6000);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [savedAppId, activeTopic]);

  const handleSaveAppId = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputAppId.trim();
    if (!/^\d{8,22}$/.test(cleaned)) {
      setConfigError('Facebook App ID chỉ gồm chữ số (thường từ 15–16 chữ số). Vui lòng kiểm tra lại.');
      return;
    }
    setConfigError('');
    try {
      localStorage.setItem(FB_APP_ID_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage error
    }
    setSavedAppId(cleaned);
    setShowConfig(false);
  };

  const handleClearAppId = () => {
    try {
      localStorage.removeItem(FB_APP_ID_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setSavedAppId('');
    setInputAppId('');
    setShowConfig(true);
    setSdkState('idle');
  };

  return (
    <section id="thao-luan" className="py-12 sm:py-16 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Hỏi đáp &amp; bình luận bằng tài khoản Facebook
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              Đặt câu hỏi hoặc chia sẻ kinh nghiệm phòng tránh lừa đảo qua Facebook Comments Plugin chính thức của Meta.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowConfig((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            <Settings2 className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <span>{savedAppId ? 'Cấu hình Facebook App ID' : 'Thiết lập App ID'}</span>
          </button>
        </div>

        {/* Topic Switcher for Facebook Comments Thread */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => onTopicChange('general')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTopic === 'general'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thảo luận chung</span>
              </button>
              {platforms.map((platform) => {
                const active = activeTopic === platform.id;
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => onTopicChange(platform.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <PlatformIcon platformId={platform.id} className="w-3.5 h-3.5 shrink-0" />
                    <span>{platform.name}</span>
                  </button>
                );
              })}
            </div>

            {savedAppId && (
              <div className="text-xs text-slate-500 font-mono tabular-nums">
                App ID: {savedAppId}
              </div>
            )}
          </div>

          {/* App ID Configuration Panel */}
          {showConfig && (
            <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Kết nối Facebook Comments Plugin bằng Facebook App ID
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  Plugin bình luận chính thức của Meta yêu cầu một App ID hợp lệ để định danh website và quản trị bình luận.
                </p>
              </div>

              <ol className="text-xs sm:text-sm text-slate-700 space-y-1.5 list-decimal list-inside">
                <li>
                  Truy cập{' '}
                  <a
                    href="https://developers.facebook.com/apps/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-700 font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    <span>Meta for Developers</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>{' '}
                  và tạo ứng dụng miễn phí (loại Consumer / Business).
                </li>
                <li>
                  Trong phần <strong>Cài đặt ứng dụng &gt; Thông tin cơ bản</strong>, thêm tên miền hiện tại (
                  <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-xs font-mono">
                    {typeof window !== 'undefined' ? window.location.hostname : ''}
                  </code>
                  ) vào mục <strong>App Domains</strong>.
                </li>
                <li>Sao chép <strong>App ID</strong> dán vào ô bên dưới (hoặc khai báo biến <code className="px-1 py-0.5 bg-white border border-slate-200 rounded text-xs font-mono">VITE_FACEBOOK_APP_ID</code>).</li>
              </ol>

              <form onSubmit={handleSaveAppId} className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex-1">
                  <label htmlFor="fb-app-id-input" className="sr-only">
                    Facebook App ID
                  </label>
                  <input
                    id="fb-app-id-input"
                    type="text"
                    value={inputAppId}
                    onChange={(e) => setInputAppId(e.target.value)}
                    placeholder="Nhập Facebook App ID (ví dụ: 123456789012345)"
                    className="w-full h-10 px-3.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-4 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Kích hoạt Plugin
                </button>
                {savedAppId && (
                  <button
                    type="button"
                    onClick={handleClearAppId}
                    className="h-10 px-3.5 text-sm font-semibold text-slate-600 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Gỡ App ID
                  </button>
                )}
              </form>

              {configError && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {configError}
                </p>
              )}
            </div>
          )}

          {/* Live Facebook Comments Plugin Mount */}
          {!savedAppId ? (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center bg-slate-50/60">
              <MessageSquare className="w-8 h-8 text-slate-400 mx-auto mb-2.5" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-900">
                Khung bình luận Facebook đang chờ Facebook App ID
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-lg mx-auto">
                Hãy dán Facebook App ID vào bảng thiết lập phía trên để hiển thị khung bình luận cho chủ đề{' '}
                <strong>
                  {activeTopic === 'general'
                    ? 'Thảo luận chung'
                    : platforms.find((p) => p.id === activeTopic)?.name}
                </strong>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sdkState === 'loading' && (
                <div className="p-6 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-600">
                  Đang tải khung bình luận chính thức từ Facebook (Meta SDK)...
                </div>
              )}

              {sdkState === 'blocked' && (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-xs sm:text-sm text-slate-700 space-y-1">
                    <p className="font-semibold text-amber-900">
                      Trình duyệt hoặc môi trường xem trước đang chặn script từ connect.facebook.net
                    </p>
                    <p>
                      Hãy kiểm tra xem bạn đã tắt trình chặn quảng cáo/theo dõi (AdBlock, Brave Shields) cho trang này và đã thêm tên miền{' '}
                      <code className="px-1 py-0.5 bg-white border border-amber-200 rounded font-mono text-xs">
                        {typeof window !== 'undefined' ? window.location.hostname : ''}
                      </code>{' '}
                      vào App Domains trong Meta for Developers chưa.
                    </p>
                  </div>
                </div>
              )}

              {sdkState === 'ready' && (
                <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    Đã kết nối Facebook Comments Plugin cho luồng:{' '}
                    <span className="font-mono">{commentThreadUrl}</span>
                  </span>
                </div>
              )}

              <div
                ref={commentsContainerRef}
                key={`${savedAppId}-${activeTopic}`}
                className="min-h-[140px] rounded-lg border border-slate-200 bg-white p-3"
              >
                <div
                  className="fb-comments"
                  data-href={commentThreadUrl}
                  data-width="100%"
                  data-numposts="8"
                  data-order-by="social"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
