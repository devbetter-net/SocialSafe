export type PlatformId = 'facebook' | 'tiktok' | 'instagram' | 'threads' | 'x';

export type CategoryId = 'auth' | 'privacy' | 'scam' | 'interaction';

export type PriorityLevel = 'essential' | 'recommended' | 'advanced';

export interface PlatformInfo {
  id: PlatformId;
  name: string;
  tagline: string;
  officialHelpUrl: string;
  securityCenterUrl: string;
  brandColor: string;
  keyFocus: string;
}

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  description: string;
}

export interface OfficialSource {
  title: string;
  publisher: string;
  url: string;
}

export interface SecurityGuide {
  id: string;
  platformId: PlatformId;
  categoryId: CategoryId;
  priority: PriorityLevel;
  title: string;
  quickSummary: string;
  whyItMatters: string;
  realWorldExample: string;
  steps: string[];
  keywords: string[];
  sources: OfficialSource[];
  relatedChecklistId?: string;
}

export interface ChecklistItem {
  id: string;
  platformId: PlatformId;
  importance: 'required' | 'recommended';
  title: string;
  impactNote: string;
  howToCheck: string;
  guideId: string;
}

export interface SecurityKnowledgeBase {
  version: string;
  lastUpdated: string;
  platforms: PlatformInfo[];
  categories: CategoryInfo[];
  synonymGroups: string[][];
  guides: SecurityGuide[];
  checklist: ChecklistItem[];
}
