import type {
  Application,
  ApplicationStatus,
  WorkMode,
} from "../types/application";
import { canTransition, isDuplicateApplication } from "./applicationState";
export { isDuplicateApplication };

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  SCREENING: "Screening",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
  GHOSTED: "Ghosted",
};

export function canTransitionStatus(current: ApplicationStatus, next: ApplicationStatus): boolean {
  return canTransition(current, next);
}

// Perhitungan Skill Match % (derived)
export function calculateSkillMatch(
  requiredSkills: string[],
  kaptenSkills: string[]
): {
  score: number;
  matchedCount: number;
  totalRequired: number;
  matchedSkills: string[];
  missingSkills: string[];
} {
  const totalRequired = requiredSkills.length;
  if (totalRequired === 0) {
    return {
      score: 100,
      matchedCount: 0,
      totalRequired: 0,
      matchedSkills: [],
      missingSkills: [],
    };
  }

  const normalizedKapten = new Set(
    kaptenSkills.map((skill) => skill.trim().toLowerCase())
  );

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const skill of requiredSkills) {
    if (normalizedKapten.has(skill.trim().toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const matchedCount = matchedSkills.length;
  const score = Math.round((matchedCount / totalRequired) * 100);

  return {
    score,
    matchedCount,
    totalRequired,
    matchedSkills,
    missingSkills,
  };
}

// Deteksi Rawan Ghosting: APPLIED atau SCREENING tidak berubah > 14 hari
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

export function isGhostingRisk(
  app: Application,
  nowMs: number = Date.now()
): boolean {
  if (app.status !== "APPLIED" && app.status !== "SCREENING") {
    return false;
  }
  const updatedMs = new Date(app.lastUpdatedAt).getTime();
  return nowMs - updatedMs > FOURTEEN_DAYS_MS;
}

// Skor Mode Kerja untuk Offer Comparator
export const WORK_MODE_SCORES: Record<WorkMode, number> = {
  Remote: 100,
  Hybrid: 75,
  Onsite: 50,
};

export interface OfferScoreBreakdown {
  salaryWeighted: number; // maks 50
  workModeBase: number; // 100 | 75 | 50
  workModeWeighted: number; // maks 25
  skillMatchPercent: number; // 0 - 100
  skillWeighted: number; // maks 25
  matchedCount: number;
  totalRequired: number;
  totalScore: number; // maks 100
}

export function calculateOfferScore(
  offer: Application,
  maxSalary: number,
  kaptenSkills: string[]
): OfferScoreBreakdown {
  const salary = offer.salaryOffer ?? 0;
  const normalizedSalary = maxSalary > 0 ? (salary / maxSalary) * 100 : 0;
  const salaryWeighted = normalizedSalary * 0.5;

  const workModeBase = WORK_MODE_SCORES[offer.workMode];
  const workModeWeighted = workModeBase * 0.25;

  const skillInfo = calculateSkillMatch(offer.requiredSkills, kaptenSkills);
  const skillWeighted = skillInfo.score * 0.25;

  const totalScore = salaryWeighted + workModeWeighted + skillWeighted;

  return {
    salaryWeighted,
    workModeBase,
    workModeWeighted,
    skillMatchPercent: skillInfo.score,
    skillWeighted,
    matchedCount: skillInfo.matchedCount,
    totalRequired: skillInfo.totalRequired,
    totalScore,
  };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
