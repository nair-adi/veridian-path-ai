import type {
  VeridianClaimCaution,
  VeridianEvidenceReference,
  VeridianEvidenceStrength,
  VeridianNextAction,
  VeridianSignalLevel,
} from "./shared";

export interface RoleRequirement {
  requirement: string;
  category: "skill" | "tool" | "domain" | "experience" | "project" | "communication" | "other";
  importance?: "Required" | "Preferred" | "Contextual";
  sourceText?: string;
}

export interface SupportedRoleSkill {
  skill: string;
  evidence: VeridianEvidenceReference[];
  strength: VeridianEvidenceStrength;
}

export interface RoleWeakEvidenceArea {
  area: string;
  whyWeak: string;
  recommendedEvidence: string;
}

export interface RoleRequirementContract {
  targetRole: string;
  pastedJobDescriptions?: string[];
  extractedRequirements: RoleRequirement[];
  supportedSkills: SupportedRoleSkill[];
  missingSkills: string[];
  weakEvidenceAreas: RoleWeakEvidenceArea[];
  recommendedProjects: VeridianNextAction[];
  recommendedElectivesOrCourses: VeridianNextAction[];
  resumeEvidenceToBuild: string[];
  fitSignal: VeridianSignalLevel;
  fitSummary: string;
  caution: VeridianClaimCaution;
}
