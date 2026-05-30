import type { VeridianClaimCaution, VeridianEvidenceReference, VeridianEvidenceStrength } from "./shared";

export interface ResumeEvidenceBulletContract {
  bullet: string;
  sourceEvidence: VeridianEvidenceReference[];
  supportedClaim: string;
  evidenceStrength: VeridianEvidenceStrength;
  caution: VeridianClaimCaution;
  explanation: string;
}

export interface ResumeEvidenceContract {
  bullets: ResumeEvidenceBulletContract[];
  evidenceSummary: string;
  needsConfirmation: string[];
  caution?: VeridianClaimCaution;
}
