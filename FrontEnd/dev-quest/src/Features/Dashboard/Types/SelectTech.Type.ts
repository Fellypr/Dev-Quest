import { StackOptionId } from "./SelectStack.Type";
import { TechItem } from "@/components/TechGrid";

export interface SelectTechViewProps {
  selectedStack?: StackOptionId;
  selectedTrack?: "web" | "mobile";
  onBack: () => void;
  onContinue?: (selectedTech: TechItem) => void;
  initialTechId?: string;
}
