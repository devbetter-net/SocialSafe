import { useCallback, useEffect, useMemo, useState } from 'react';
import rawKnowledgeBase from './data/security-knowledge.json';
import type {
  CategoryInfo,
  ChecklistItem,
  PlatformId,
  PlatformInfo,
  SecurityGuide,
  SecurityKnowledgeBase,
} from './types/security';
import { TopBar } from './components/TopBar';
import { OverviewSection } from './components/OverviewSection';
import { KnowledgeExplorer } from './components/KnowledgeExplorer';
import { ChecklistSection } from './components/ChecklistSection';
import { FacebookCommentsSection } from './components/FacebookCommentsSection';
import { GuideDetailDrawer } from './components/GuideDetailDrawer';

const CHECKLIST_STORAGE_KEY = 'khienso_checklist_completed_v1';

const knowledgeBase = rawKnowledgeBase as SecurityKnowledgeBase;

export default function App() {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | 'all'>('all');
  const [checklistPlatformFilter, setChecklistPlatformFilter] = useState<PlatformId | 'all'>('all');
  const [activeGuide, setActiveGuide] = useState<SecurityGuide | null>(null);
  const [commentTopic, setCommentTopic] = useState<PlatformId | 'general'>('facebook');

  const [completedIds, setCompletedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(Array.from(completedIds)));
    } catch {
      // Ignore storage quota issues
    }
  }, [completedIds]);

  const platformMap = useMemo(() => {
    const map = new Map<PlatformId, PlatformInfo>();
    for (const p of knowledgeBase.platforms) map.set(p.id, p);
    return map;
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, CategoryInfo>();
    for (const c of knowledgeBase.categories) map.set(c.id, c);
    return map;
  }, []);

  const checklistMap = useMemo(() => {
    const map = new Map<string, ChecklistItem>();
    for (const item of knowledgeBase.checklist) map.set(item.id, item);
    return map;
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleToggleChecklistItem = useCallback((id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleResetChecklist = useCallback(() => {
    setCompletedIds(new Set());
  }, []);

  const handleSelectPlatformFromOverview = useCallback(
    (platformId: PlatformId) => {
      setSelectedPlatform(platformId);
      scrollToSection('tra-cuu');
    },
    [scrollToSection]
  );

  const handleJumpToChecklist = useCallback(
    (platformId?: PlatformId) => {
      if (platformId) {
        setChecklistPlatformFilter(platformId);
      } else {
        setChecklistPlatformFilter('all');
      }
      scrollToSection('checklist');
    },
    [scrollToSection]
  );

  const handleHeroSearchSubmit = useCallback(
    (q: string) => {
      setSearchQuery(q);
      scrollToSection('tra-cuu');
    },
    [scrollToSection]
  );

  const handleJumpToComments = useCallback(
    (platformId: PlatformId) => {
      setCommentTopic(platformId);
      scrollToSection('thao-luan');
    },
    [scrollToSection]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar onNavigate={scrollToSection} />

      <main className="flex-1">
        <OverviewSection
          platforms={knowledgeBase.platforms}
          guides={knowledgeBase.guides}
          checklist={knowledgeBase.checklist}
          completedIds={completedIds}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleHeroSearchSubmit}
          onSelectPlatform={handleSelectPlatformFromOverview}
          onJumpToChecklist={handleJumpToChecklist}
        />

        <KnowledgeExplorer
          knowledgeBase={knowledgeBase}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedPlatform={selectedPlatform}
          onSelectPlatform={setSelectedPlatform}
          onOpenGuide={setActiveGuide}
        />

        <ChecklistSection
          platforms={knowledgeBase.platforms}
          checklist={knowledgeBase.checklist}
          guides={knowledgeBase.guides}
          completedIds={completedIds}
          activePlatformFilter={checklistPlatformFilter}
          onPlatformFilterChange={setChecklistPlatformFilter}
          onToggleItem={handleToggleChecklistItem}
          onResetAll={handleResetChecklist}
          onOpenGuide={setActiveGuide}
        />

        <FacebookCommentsSection
          platforms={knowledgeBase.platforms}
          activeTopic={commentTopic}
          onTopicChange={setCommentTopic}
        />
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-500">
          <div>
            <span className="font-bold text-slate-900">SocialSafe</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Tài liệu tham khảo cộng đồng tổng hợp từ hướng dẫn chính thức của Meta, TikTok và X.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {knowledgeBase.platforms.map((p) => (
              <a
                key={p.id}
                href={p.officialHelpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-900 hover:underline underline-offset-2 whitespace-nowrap"
              >
                Trợ giúp {p.name}
              </a>
            ))}
          </div>
        </div>
      </footer>

      <GuideDetailDrawer
        guide={activeGuide}
        platform={activeGuide ? platformMap.get(activeGuide.platformId) : undefined}
        category={activeGuide ? categoryMap.get(activeGuide.categoryId) : undefined}
        linkedChecklist={
          activeGuide?.relatedChecklistId
            ? checklistMap.get(activeGuide.relatedChecklistId)
            : undefined
        }
        isChecklistDone={
          activeGuide?.relatedChecklistId
            ? completedIds.has(activeGuide.relatedChecklistId)
            : false
        }
        onToggleChecklist={handleToggleChecklistItem}
        onClose={() => setActiveGuide(null)}
        onJumpToComments={handleJumpToComments}
      />
    </div>
  );
}
