import type { Application, ApplicationStatus } from '../types/application'

const allowedTransitions: Record<ApplicationStatus, readonly ApplicationStatus[]> = {
  WISHLIST: ['APPLIED', 'REJECTED'],
  APPLIED: ['SCREENING', 'REJECTED', 'GHOSTED'],
  SCREENING: ['INTERVIEW', 'REJECTED', 'GHOSTED'],
  INTERVIEW: ['OFFER', 'REJECTED', 'GHOSTED'],
  OFFER: [],
  REJECTED: [],
  GHOSTED: ['SCREENING'],
}

export function getAllowedTransitions(status: ApplicationStatus): ApplicationStatus[] {
  return [...allowedTransitions[status]]
}

export function canTransition(
  currentStatus: ApplicationStatus,
  nextStatus: ApplicationStatus,
): boolean {
  return allowedTransitions[currentStatus].includes(nextStatus)
}

export function isDuplicateApplication(
  applications: Application[],
  company: string,
  role: string,
): boolean {
  const normalizedCompany = company.trim().toLocaleLowerCase()
  const normalizedRole = role.trim().toLocaleLowerCase()

  return applications.some(
    (application) =>
      application.company.trim().toLocaleLowerCase() === normalizedCompany &&
      application.role.trim().toLocaleLowerCase() === normalizedRole,
  )
}
