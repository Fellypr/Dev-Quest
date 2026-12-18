"use client";

import { useState, useMemo, useCallback } from "react";
import { TrackOptionId } from "../Types/CreateRoadmap.Type";
import { StackOptionId } from "../Types/SelectStack.Type";
import {
  TechItem,
  DEFAULT_FRONTEND_TECH_LIST,
  DEFAULT_BACKEND_TECH_LIST,
  DEFAULT_MOBILE_TECH_LIST,
} from "@/components/TechGrid";

export function useSelectTech(
  selectedStack: StackOptionId = "frontend",
  selectedTrack: TrackOptionId = "web",
  onContinueCallback?: (tech: TechItem) => void,
  initialTechId?: string
) {
  const techList = useMemo(() => {
    if (selectedTrack === "mobile") {
      return DEFAULT_MOBILE_TECH_LIST;
    }
    if (selectedStack === "frontend") {
      return DEFAULT_FRONTEND_TECH_LIST;
    }
    if (selectedStack === "backend") {
      return DEFAULT_BACKEND_TECH_LIST;
    }
    return DEFAULT_FRONTEND_TECH_LIST;
  }, [selectedStack, selectedTrack]);

  const [selectedTechId, setSelectedTechId] = useState<string | undefined>(
    () => {
      if (initialTechId && techList.some((item) => item.id === initialTechId)) {
        return initialTechId;
      }
      return techList[0]?.id;
    }
  );

  const selectedTech = useMemo(() => {
    return techList.find((item) => item.id === selectedTechId) || techList[0];
  }, [techList, selectedTechId]);

  const resolvedSelectedTechId = selectedTech?.id;

  const selectTech = useCallback((item: TechItem) => {
    setSelectedTechId(item.id);
  }, []);

  const handleContinue = useCallback(() => {
    if (selectedTech && onContinueCallback) {
      onContinueCallback(selectedTech);
    }
  }, [selectedTech, onContinueCallback]);

  const stackTitle = useMemo(() => {
    if (selectedTrack === "mobile") return "Mobile";
    switch (selectedStack) {
      case "frontend":
        return "FrontEnd";
      case "backend":
        return "BackEnd";
      default:
        return "FrontEnd";
    }
  }, [selectedStack, selectedTrack]);

  return {
    techList,
    selectedTechId: resolvedSelectedTechId,
    selectedTech,
    selectTech,
    handleContinue,
    stackTitle,
  };
}
