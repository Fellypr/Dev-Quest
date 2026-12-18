import { ExperienceLevelId } from "@/Features/Presentation";

export interface ExperienceLevelOption {
  id: ExperienceLevelId;
  title: string;
  badge: string;
  description: string;
  image: string;
}

export interface SelectLevelViewProps {
  initialLevel?: ExperienceLevelId;
  selectedTechnology?: string;
  onBack: () => void;
  onContinue: (selectedLevel: ExperienceLevelId) => void;
}
