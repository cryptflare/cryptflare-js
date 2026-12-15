import { APIResource, enc } from './api-resource'
import type {
  ApplyWorkspaceRulesInput,
  ApplyWorkspaceRulesResult,
  CreateWorkspaceRuleInput,
  UpdateWorkspaceRuleInput,
  WorkspaceRule,
  WorkspaceRulePreview,
} from '../types'
import type { RequestOptions } from '../types/options'

type OrgScope = { organisation?: string }

const base = (org: string) => `/v1/organisations/${enc(org)}/workspace-rules`

/**
 * Naming rules that place new workspaces in another one. Mounted at
 * `/v1/organisations/:org/workspace-rules`.
 */
export class WorkspaceRules extends APIResource {
  /** `GET /workspace-rules`. In the order they are tried. Requires `workspaces:read`. */
  list(input: OrgScope = {}, options?: RequestOptions): Promise<WorkspaceRule[]> {
    const org = this.resolveOrg(input)
    return this.requestData<WorkspaceRule[]>({ method: 'GET', path: base(org) }, options)
  }

  /** `POST /workspace-rules`. Existing workspaces do not move. Requires `workspaces:update`. */
  create(
    input: OrgScope & CreateWorkspaceRuleInput,
    options?: RequestOptions,
  ): Promise<WorkspaceRule> {
    const org = this.resolveOrg(input)
    const { organisation: _, ...body } = input
    return this.requestData<WorkspaceRule>({ method: 'POST', path: base(org), body }, options)
  }

  /** `PATCH /workspace-rules/:id`. Send `pattern` and `patternKind` together. Requires `workspaces:update`. */
  update(
    input: OrgScope & UpdateWorkspaceRuleInput & { id: string },
    options?: RequestOptions,
  ): Promise<WorkspaceRule> {
    const org = this.resolveOrg(input)
    const { organisation: _, id, ...body } = input
    return this.requestData<WorkspaceRule>(
      { method: 'PATCH', path: `${base(org)}/${enc(id)}`, body },
      options,
    )
  }

  /** `DELETE /workspace-rules/:id`. Workspaces it placed stay where they are. Requires `workspaces:update`. */
  delete(input: OrgScope & { id: string }, options?: RequestOptions): Promise<void> {
    const org = this.resolveOrg(input)
    return this.request<void>({ method: 'DELETE', path: `${base(org)}/${enc(input.id)}` }, options)
  }

  /** `GET /workspace-rules/preview`. What the rules would move, changing nothing. Requires `workspaces:update`. */
  preview(input: OrgScope = {}, options?: RequestOptions): Promise<WorkspaceRulePreview> {
    const org = this.resolveOrg(input)
    return this.requestData<WorkspaceRulePreview>(
      { method: 'GET', path: `${base(org)}/preview` },
      options,
    )
  }

  /**
   * `POST /workspace-rules/apply`. Makes the previewed moves you name.
   * Everyone with access to a target gets access to what is placed in it.
   * Requires `workspaces:update`.
   */
  apply(
    input: OrgScope & ApplyWorkspaceRulesInput,
    options?: RequestOptions,
  ): Promise<ApplyWorkspaceRulesResult> {
    const org = this.resolveOrg(input)
    return this.requestData<ApplyWorkspaceRulesResult>(
      { method: 'POST', path: `${base(org)}/apply`, body: { moves: input.moves } },
      options,
    )
  }
}
