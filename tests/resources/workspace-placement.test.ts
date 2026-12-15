import { describe, expect, it } from 'vitest'

import { ConflictError } from '@/core/errors'
import { CryptFlare } from '@/index'
import { makeFetchMock } from '@tests/helpers/fetch-mock'

const ORG = 'https://api.cryptflare.com/v1/organisations/acme'

function client(status = 200, body: unknown = { data: [] }) {
  const mock = makeFetchMock([{ status, body }])
  const cf = new CryptFlare({
    apiKey: 'cf_pat_abc',
    fetch: mock.fetch,
    retry: false,
    organisation: 'acme',
  })
  const sent = () => ({
    method: mock.calls[0]?.method,
    url: mock.calls[0]?.url,
    body: mock.calls[0]?.body ? JSON.parse(mock.calls[0].body) : undefined,
  })
  return { cf, sent }
}

describe('workspaces placement', () => {
  it('move sends the target, the prefix and dryRun', async () => {
    const { cf, sent } = client()
    await cf.workspaces.move({
      workspace: 'peak-web',
      targetWorkspaceId: 'peak',
      prefix: 'web',
      dryRun: true,
    })
    expect(sent()).toEqual({
      method: 'POST',
      url: `${ORG}/workspaces/peak-web/move`,
      body: { targetWorkspaceId: 'peak', prefix: 'web', dryRun: true },
    })
  })

  it('move throws ConflictError when a name is taken in the target', async () => {
    const { cf } = client(409, { error: 'CONFLICT', message: 'taken', status: 409 })
    await expect(
      cf.workspaces.move({ workspace: 'peak-web', targetWorkspaceId: 'peak' }),
    ).rejects.toBeInstanceOf(ConflictError)
  })

  it('restore posts to the placed workspace', async () => {
    const { cf, sent } = client()
    await cf.workspaces.restore({ workspace: 'peak-web' })
    expect(sent()).toMatchObject({ method: 'POST', url: `${ORG}/workspaces/peak-web/restore` })
  })

  it('list leaves placed workspaces out only when told to', async () => {
    const plain = client()
    await plain.cf.workspaces.list()
    expect(plain.sent().url).toBe(`${ORG}/workspaces`)

    const topLevel = client()
    await topLevel.cf.workspaces.list({ placed: 'exclude' })
    expect(topLevel.sent().url).toBe(`${ORG}/workspaces?placed=exclude`)
  })
})

describe('workspaceRules', () => {
  it('create sends the rule without the organisation', async () => {
    const { cf, sent } = client(201)
    await cf.workspaceRules.create({
      organisation: 'acme',
      patternKind: 'wildcard',
      pattern: 'peak-*',
      targetWorkspaceId: 'peak',
    })
    expect(sent()).toEqual({
      method: 'POST',
      url: `${ORG}/workspace-rules`,
      body: { patternKind: 'wildcard', pattern: 'peak-*', targetWorkspaceId: 'peak' },
    })
  })

  it('update names the rule in the path, not the body', async () => {
    const { cf, sent } = client()
    await cf.workspaceRules.update({ id: 'r/1', enabled: false })
    expect(sent()).toEqual({
      method: 'PATCH',
      url: `${ORG}/workspace-rules/r%2F1`,
      body: { enabled: false },
    })
  })

  it('lists, previews and deletes', async () => {
    const list = client()
    await list.cf.workspaceRules.list()
    expect(list.sent()).toMatchObject({ method: 'GET', url: `${ORG}/workspace-rules` })

    const preview = client()
    await preview.cf.workspaceRules.preview()
    expect(preview.sent()).toMatchObject({ method: 'GET', url: `${ORG}/workspace-rules/preview` })

    const gone = client(200, { success: true })
    await gone.cf.workspaceRules.delete({ id: 'r1' })
    expect(gone.sent()).toMatchObject({ method: 'DELETE', url: `${ORG}/workspace-rules/r1` })
  })

  it('apply sends the moves and answers what was skipped', async () => {
    const data = { moved: [], skipped: [{ workspaceId: 'ws_1', reason: 'taken' }] }
    const { cf, sent } = client(200, { data })
    const moves = [{ workspaceId: 'ws_1', targetWorkspaceId: 'ws_2' }]
    expect(await cf.workspaceRules.apply({ moves })).toEqual(data)
    expect(sent()).toEqual({ method: 'POST', url: `${ORG}/workspace-rules/apply`, body: { moves } })
  })
})
