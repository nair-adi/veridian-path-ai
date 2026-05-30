import type {
  VeridianClaimCaution,
  VeridianEvidenceReference,
  VeridianEvidenceStrength,
  VeridianNextAction,
  VeridianSignalLevel,
} from "./shared";

export interface JourneyEvidenceStatus {
  label: string;
  state: string;
  strength?: VeridianEvidenceStrength;
}

export interface JourneyPathwaySignalContract {
  pathway: string;
  signalLevel: VeridianSignalLevel;
  evidenceStatus: JourneyEvidenceStatus[];
  evidenceCourses: string[];
  evidence: string[];
  missingSkills: string[];
  note: string;
  caution?: VeridianClaimCaution;
  sources?: VeridianEvidenceReference[];
}

export interface JourneyCourseCombinationEvidence {
  title: string;
  courseCodes: string[];
  supportedSkills: string[];
  evidenceStrength: VeridianEvidenceStrength;
  explanation: string;
}

export interface JourneyAnalysisContract {
  pathwaySignals: JourneyPathwaySignalContract[];
  courseCombinationEvidence: JourneyCourseCombinationEvidence[];
  gaps: string[];
  recommendedNextCourses?: VeridianNextAction[];
  recommendedProjects?: VeridianNextAction[];
  caution?: VeridianClaimCaution;
}
