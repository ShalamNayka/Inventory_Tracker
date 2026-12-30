// @vitest-environment node
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getItems } from '../../../lib/api';
import { getSession } from '../../../lib/auth';
import { GET } from './route';

vi.mock('../../../lib/api', () => ({ getItems: vi.fn() }));
vi.mock('../../../lib/auth', () => ({ getSession: vi.fn() }));

const request = () => new NextRequest('http://localhost/api/items');

describe('GET /api/items', () => {
  beforeEach(() => vi.mocked(getItems).mockResolvedValue([]));

  it('rejects signed-out requests without loading inventory', async () => {
    vi.mocked(getSession).mockResolvedValue(null);
    expect((await GET(request())).status).toBe(401);
    expect(getItems).not.toHaveBeenCalled();
  });

  it.each(['admin', 'viewer'] as const)('returns inventory to a signed-in %s', async (role) => {
    vi.mocked(getSession).mockResolvedValue({ username: 'user', role, expiresAt: Date.now() + 1000 });
    expect((await GET(request())).status).toBe(200);
    expect(getItems).toHaveBeenCalledOnce();
  });
});
