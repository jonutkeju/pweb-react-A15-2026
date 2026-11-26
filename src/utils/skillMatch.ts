export interface SkillMatch {
  score: number
  matchingSkills: string[]
  missingSkills: string[]
}

export function getSkillMatch(userSkills: string[], requiredSkills: string[]): SkillMatch {
  const normalizedUserSkills = new Set(
    userSkills.map((skill) => skill.trim().toLocaleLowerCase()).filter(Boolean),
  )
  const matchingSkills = requiredSkills.filter((skill) =>
    normalizedUserSkills.has(skill.trim().toLocaleLowerCase()),
  )
  const missingSkills = requiredSkills.filter(
    (skill) => !normalizedUserSkills.has(skill.trim().toLocaleLowerCase()),
  )

  return {
    score:
      requiredSkills.length === 0
        ? 0
        : Math.round((matchingSkills.length / requiredSkills.length) * 100),
    matchingSkills,
    missingSkills,
  }
}
