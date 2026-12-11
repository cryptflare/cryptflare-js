import { describe, expect, it } from 'vitest'

import { CryptFlare } from '@/index'
import { PermissionDeniedError } from '@/core/errors'
import { makeFetchMock } from '@tests/helpers/fetch-mock'

const URL = 'https://api.cryptflare.com/v1/organisations/acme/sync-connections/consolidate'

function client(responses: Parameters<typeof makeFetchMock>[0]) {
  const mock = makeFetchMock(responses)
  const cf = new CryptFlare({
    apiKey: 'cf_pat_abc',
    fetch: mock.fetch,
    retry: false,
    organisation: 'acme',
  })
  return { cf, calls: mock.calls }
}

describe('syncConnections.consolidate', () => {
  it('POSTs dryRun false by default and answers the merged groups', async () => {
    const data = { dryRun: false, groups: [], removed: 2 }
    const { cf, calls } = client([{ status: 200, body: { data } }])

    const out = await cf.syncConnections.consolidate()

    expect(out).toEqual({ data })
    expect(calls[0]?.method).toBe('POST')
    expect(calls[0]?.url).toBe(URL)
    expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual({ dryRun: false })
  })

  it('sends dryRun true when asked, so nothing is merged', async () => {
    const { cf, calls } = client([
      { status: 200, body: { data: { dryRun: true, groups: [], removed: 0 } } },
    ])

    await cf.syncConnections.consolidate({ dryRun: true })

    expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual({ dryRun: true })
  })

  it('throws PermissionDeniedError when the token lacks sync:manage', async () => {
    const { cf } = client([
      {
        status: 403,
        body: {
          error: 'RBAC_INSUFFICIENT_PERMISSIONS',
          message: 'Missing sync:manage',
          status: 403,
        },
      },
    ])

    await expect(cf.syncConnections.consolidate()).rejects.toBeInstanceOf(PermissionDeniedError)
  })
})
