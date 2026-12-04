import { describe, expect, it } from 'vitest'

import { CryptFlare } from '@/index'
import { makeFetchMock } from '@tests/helpers/fetch-mock'

describe('environments.markers', () => {
  it('POSTs the environments to /v1/organisations/:org/secret-markers and answers data', async () => {
    const data = [{ workspace: 'shop', environment: 'development', marker: '2.3.x' }]
    const { fetch: f, calls } = makeFetchMock([{ status: 200, body: { data } }])
    const client = new CryptFlare({
      apiKey: 'cf_pat_abc',
      fetch: f,
      retry: false,
      organisation: 'acme',
    })

    const out = await client.environments.markers({
      environments: [{ workspace: 'shop', environment: 'development' }],
    })

    expect(out).toEqual(data)
    expect(calls).toHaveLength(1)
    expect(calls[0]?.method).toBe('POST')
    expect(calls[0]?.url).toBe('https://api.cryptflare.com/v1/organisations/acme/secret-markers')
    expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual({
      environments: [{ workspace: 'shop', environment: 'development' }],
    })
  })
})
