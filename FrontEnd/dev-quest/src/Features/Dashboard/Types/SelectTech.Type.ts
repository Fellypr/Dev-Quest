import { TrackOptionId } from "./CreateRoadmap.Type";
import { StackOptionId } from "./SelectStack.Type";
import { TechItem } from "@/components/TechGrid";

export interface SelectTechViewProps {
  selectedStack?: StackOptionId;
  selectedTrack?: TrackOptionId;
  onBack: () => void;
  onContinue?: (selectedTech: TechItem) => void;
  initialTechId?: string;
}
