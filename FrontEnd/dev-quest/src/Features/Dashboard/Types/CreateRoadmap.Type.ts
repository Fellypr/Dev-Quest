export type TrackOptionId = "web" | "mobile";

export type CriarRoadmapViewProps = {
  initialTrack?: TrackOptionId;
  onBack?: () => void;
  onContinue?: (selectedTrack: TrackOptionId) => void;
};
