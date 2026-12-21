import { UserRoadmapItem } from "./RoadmapsList.Type";

export type TrailLessonStatus = "completed" | "available" | "locked";

export interface TrailLessonItem {
  id: string;
  order: number;
  title: string;
  shortSubtitle: string;
  description: string;
  xpReward: number;
  status: TrailLessonStatus;
}

export interface TrailBossQuest {
  id: string;
  kicker: string;
  milestoneKicker: string;
  title: string;
  milestoneTitle: string;
  description: string;
  xpReward: number;
  isUnlocked: boolean;
  lockedReason: string;
}

export interface GamifiedTrailUnit {
  id: string;
  topicBadge: string;
  title: string;
  description: string;
  currentXp: number;
  goalXp: number;
  lessons: TrailLessonItem[];
  bossQuest: TrailBossQuest;
}

export interface GamifiedTrailData {
  id: string;
  areaStackBadge: string;
  technologyBadge: string;
  levelLabel: string;
  totalXp: number;
  goalTotalXp: number;
  unit: GamifiedTrailUnit;
}

export interface GamifiedTrailViewProps {
  roadmap?: UserRoadmapItem | null;
  onBack: () => void;
  onStartLesson?: (lesson: TrailLessonItem, trail: GamifiedTrailData) => void;
  onOpenChallenge?: (
    challenge: TrailBossQuest,
    trail: GamifiedTrailData
  ) => void;
}
