import type { Application } from '../types/application'

export interface InterviewConflict {
  first: Application
  second: Application
  differenceMinutes: number
}

export function findInterviewConflicts(
  applications: Application[],
  windowMinutes = 60,
): InterviewConflict[] {
  const interviews = applications
    .filter(
      (application): application is Application & { interviewDateTime: string } =>
        application.status === 'INTERVIEW' && Boolean(application.interviewDateTime),
    )
    .map((application) => ({
      application,
      timestamp: Date.parse(application.interviewDateTime),
    }))
    .filter((interview) => Number.isFinite(interview.timestamp))
    .sort((first, second) => first.timestamp - second.timestamp)

  const conflicts: InterviewConflict[] = []

  for (let firstIndex = 0; firstIndex < interviews.length; firstIndex += 1) {
    const first = interviews[firstIndex]

    for (let secondIndex = firstIndex + 1; secondIndex < interviews.length; secondIndex += 1) {
      const second = interviews[secondIndex]
      const differenceMinutes = (second.timestamp - first.timestamp) / 60_000

      if (differenceMinutes >= windowMinutes) {
        break
      }

      conflicts.push({
        first: first.application,
        second: second.application,
        differenceMinutes,
      })
    }
  }

  return conflicts
}
