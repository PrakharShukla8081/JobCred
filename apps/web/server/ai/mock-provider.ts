import type { AIProvider, AIProviderRequest, AIProviderResponse } from './types'

export class MockAIProvider implements AIProvider {
  readonly aiModel = 'jobcred-mock-rubric-v1'

  async generateRoleSkills(request: AIProviderRequest): Promise<AIProviderResponse> {
    const roleText = `${request.input.roleFamily} ${request.input.title} ${request.input.description ?? ''} ${request.input.roleBrief ?? ''}`.toLowerCase()

    if (roleText.includes('devops') || roleText.includes('cloud') || roleText.includes('infrastructure')) {
      return {
        skills: [
          { name: 'CI/CD pipelines', type: 'must', level: 'Advanced', importance: 5, rationale: 'Required for reliable deployment automation.', source: 'AI_PROPOSED' },
          { name: 'Cloud infrastructure', type: 'must', level: 'Advanced', importance: 5, rationale: 'Required for operating production environments.', source: 'AI_PROPOSED' },
          { name: 'Infrastructure as code', type: 'preferred', level: 'Intermediate', importance: 4, rationale: 'Supports repeatable and reviewable infrastructure changes.', source: 'AI_PROPOSED' },
          { name: 'Incident response', type: 'transferable', level: 'Intermediate', importance: 3, rationale: 'Useful for maintaining service reliability across technical roles.', source: 'AI_PROPOSED' },
        ],
      }
    }

    if (roleText.includes('backend') || roleText.includes('api') || roleText.includes('server')) {
      return {
        skills: [
          { name: 'Backend API development', type: 'must', level: 'Advanced', importance: 5, rationale: 'Required for implementing and maintaining role-relevant services.', source: 'AI_PROPOSED' },
          { name: 'Database design', type: 'must', level: 'Advanced', importance: 5, rationale: 'Required for reliable data storage and retrieval.', source: 'AI_PROPOSED' },
          { name: 'Testing and debugging', type: 'preferred', level: 'Intermediate', importance: 4, rationale: 'Supports code quality and maintainability.', source: 'AI_PROPOSED' },
          { name: 'System design', type: 'transferable', level: 'Intermediate', importance: 3, rationale: 'Useful for designing maintainable services and integrations.', source: 'AI_PROPOSED' },
        ],
      }
    }

    return {
      skills: [
        { name: 'Role-specific fundamentals', type: 'must', level: 'Intermediate', importance: 5, rationale: 'Core knowledge needed for the role brief.', source: 'AI_PROPOSED' },
        { name: 'Stakeholder collaboration', type: 'preferred', level: 'Intermediate', importance: 4, rationale: 'Supports clear planning and delivery.', source: 'AI_PROPOSED' },
        { name: 'Problem solving', type: 'transferable', level: 'Intermediate', importance: 3, rationale: 'Useful across varied work contexts.', source: 'AI_PROPOSED' },
      ],
    }
  }
}
