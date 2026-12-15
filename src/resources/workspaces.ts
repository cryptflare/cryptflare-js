import { APIResource, enc } from './api-resource'
import type { RequestOptions } from '../types/options'
import type {
  MoveWorkspaceInput,
  MoveWorkspaceResult,
  WorkspaceListResponse,
  WorkspaceResponse,
} from '../types'

type WsScope = { organisation?: string; workspace?: string }

/** Workspaces. Mounted at `/v1/organisations/:org/workspaces`. */
export class Workspaces extends APIResource {
  /**
   * `GET /v1/organisations/:org/workspaces`. A workspace placed in another is
   * listed with its `placed_in_id` unless `placed` is `exclude`. Requires
   * `workspaces:read`.
   */
  list(
    input: { organisation?: string; placed?: 'include' | 'exclude' } = {},
    options?: RequestOptions,
  ): Promise<WorkspaceListResponse['data']> {
    return this.requestData<WorkspaceListResponse['data']>(
      {
        method: 'GET',
        path: `/v1/organisations/${enc(this.resolveOrg(input))}/workspaces`,
        ...(input.placed !== undefined && { query: { placed: input.placed } }),
      },
      options,
    )
  }

  /** `POST /v1/organisations/:org/workspaces`. Requires `workspaces:create`. */
  create(
    input: { organisation?: string; name: string; slug: string },
    options?: RequestOptions,
  ): Promise<WorkspaceResponse['data']> {
    const org = this.resolveOrg(input)
    return this.requestData<WorkspaceResponse['data']>(
      {
        method: 'POST',
        path: `/v1/organisations/${enc(org)}/workspaces`,
        body: { name: input.name, slug: input.slug },
      },
      options,
    )
  }

  /** `GET /v1/organisations/:org/workspaces/:workspace`. Requires `workspaces:read`. */
  get(input: WsScope = {}, options?: RequestOptions): Promise<WorkspaceResponse['data']> {
    const { organisation, workspace } = this.resolveWorkspace(input)
    return this.requestData<WorkspaceResponse['data']>(
      {
        method: 'GET',
        path: `/v1/organisations/${enc(organisation)}/workspaces/${enc(workspace)}`,
      },
      options,
    )
  }

  /** `DELETE /v1/organisations/:org/workspaces/:workspace`. Requires `workspaces:delete`. */
  delete(input: WsScope = {}, options?: RequestOptions): Promise<void> {
    const { organisation, workspace } = this.resolveWorkspace(input)
    return this.request<void>(
      {
        method: 'DELETE',
        path: `/v1/organisations/${enc(organisation)}/workspaces/${enc(workspace)}`,
      },
      options,
    )
  }

  /**
   * `POST /v1/organisations/:org/workspaces/:workspace/move`. Places the
   * workspace in another: its environments move there with a prefix, and
   * everyone with access to the target can reach them. Send `dryRun` to see
   * the result first. Requires `workspaces:update`.
   */
  move(
    input: WsScope & MoveWorkspaceInput,
    options?: RequestOptions,
  ): Promise<MoveWorkspaceResult> {
    const { organisation, workspace } = this.resolveWorkspace(input)
    const { organisation: _org, workspace: _ws, ...body } = input
    return this.requestData<MoveWorkspaceResult>(
      {
        method: 'POST',
        path: `/v1/organisations/${enc(organisation)}/workspaces/${enc(workspace)}/move`,
        body,
      },
      options,
    )
  }

  /**
   * `POST /v1/organisations/:org/workspaces/:workspace/restore`. Puts a
   * placed workspace back at the top level under its old names. Requires
   * `workspaces:update`.
   */
  restore(input: WsScope = {}, options?: RequestOptions): Promise<WorkspaceResponse['data']> {
    const { organisation, workspace } = this.resolveWorkspace(input)
    return this.requestData<WorkspaceResponse['data']>(
      {
        method: 'POST',
        path: `/v1/organisations/${enc(organisation)}/workspaces/${enc(workspace)}/restore`,
      },
      options,
    )
  }
}
