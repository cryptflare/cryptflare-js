/** Public types backed by the vendored `workspace-placement` schemas. */
import type {
  ApplyWorkspaceRulesBody as _ApplyWorkspaceRulesBody,
  ApplyWorkspaceRulesResponse as _ApplyWorkspaceRulesResponse,
  CreateWorkspaceRuleBody as _CreateWorkspaceRuleBody,
  MoveWorkspaceBody as _MoveWorkspaceBody,
  MoveWorkspaceResponse as _MoveWorkspaceResponse,
  PlacementPlan as _PlacementPlan,
  UpdateWorkspaceRuleBody as _UpdateWorkspaceRuleBody,
  WorkspaceRule as _WorkspaceRule,
  WorkspaceRulePreviewResponse as _WorkspaceRulePreviewResponse,
} from '../_vendored/schemas/workspace-placement'

export type MoveWorkspaceInput = _MoveWorkspaceBody
/** What placing a workspace in another does, or would do, to each environment. */
export type WorkspacePlacementPlan = _PlacementPlan
export type MoveWorkspaceResult = _MoveWorkspaceResponse['data']
export type WorkspaceRule = _WorkspaceRule
export type CreateWorkspaceRuleInput = _CreateWorkspaceRuleBody
export type UpdateWorkspaceRuleInput = _UpdateWorkspaceRuleBody
export type WorkspaceRulePreview = _WorkspaceRulePreviewResponse['data']
export type ApplyWorkspaceRulesInput = _ApplyWorkspaceRulesBody
export type ApplyWorkspaceRulesResult = _ApplyWorkspaceRulesResponse['data']
