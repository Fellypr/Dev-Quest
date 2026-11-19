"use client";

import { useState, useMemo, useCallback } from "react";
import { StackOptionId } from "../Types/SelectStack.Type";
import {
  TechItem,
  DEFAULT_FRONTEND_TECH_LIST,
  DEFAULT_BACKEND_TECH_LIST,
  DEFAULT_MOBILE_TECH_LIST,
} from "@/components/TechGrid";

export function useSelectTech(
  selectedStack: StackOptionId = "frontend",
  selectedTrack: "web" | "mobile" = "web",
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
    if (selectedStack === "fullstack") {
      const combined = [...DEFAULT_FRONTEND_TECH_LIST];
      for (const item of DEFAULT_BACKEND_TECH_LIST) {
        if (!combined.some((t) => t.id === item.id)) {
          combined.push(item);
        }
      }
      return combined;
    }
    return DEFAULT_FRONTEND_TECH_LIST;
  }, [selectedStack, selectedTrack]);

  const [selectedTechId, setSelectedTechId] = useState<string | undefined>(
    initialTechId || techList[0]?.id
  );

  const selectedTech = useMemo(() => {
    return techList.find((item) => item.id === selectedTechId) || techList[0];
  }, [techList, selectedTechId]);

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
      case "fullstack":
        return "FullStack";
      default:
        return "FrontEnd";
    }
  }, [selectedStack, selectedTrack]);

  return {
    techList,
    selectedTechId,
    selectedTech,
    selectTech,
    handleContinue,
    stackTitle,
  };
}
