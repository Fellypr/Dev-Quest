export type RoadmapStepStatus = "completed" | "in_progress" | "next" | "locked";

export type RoadmapBadgeTone = "yellow" | "purple" | "cyan" | "emerald";

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  status: RoadmapStepStatus;
}

export interface UserRoadmapItem {
  id: string;
  technology: string;
  shortLabel: string;
  badgeTone: RoadmapBadgeTone;
  trailTitle: string;
  trailSubtitle: string;
  nextStepTitle: string;
  nextStepDescription: string;
  nextAchievementTitle: string;
  progress: number;
  lastActivity: string;
  steps: RoadmapStep[];
}

export interface MyRoadmapsViewProps {
  onContinueRoadmap?: (roadmap: UserRoadmapItem) => void;
  onCreateRoadmap?: () => void;
}
