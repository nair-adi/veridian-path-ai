import type {
  VeridianClaimCaution,
  VeridianEvidenceReference,
  VeridianEvidenceStrength,
  VeridianSignalLevel,
} from "./shared";

export interface ProjectEvidenceContract {
  title: string;
  targetPathway: string;
  artifactType: string;
  description: string;
  skillsProven: string[];
  sourceEvidence: VeridianEvidenceReference[];
  resumeValue: string;
  interviewValue: string;
  evidenceStrength: VeridianEvidenceStrength;
  signalLevel?: VeridianSignalLevel;
  caution?: VeridianClaimCaution;
}
