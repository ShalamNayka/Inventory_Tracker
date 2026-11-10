import { NextRequest, NextResponse } from 'next/server';
import { createSession, type Role } from '../../../../lib/auth';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as { username?: unknown; password?: unknown; role?: unknown } | null;
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const role = body?.role === 'viewer' ? 'viewer' : body?.role === 'admin' ? 'admin' : null;
  if (!username || password.length < 4 || !role) return NextResponse.json({ message: 'Enter a username, a valid role, and a password with at least 4 characters.' }, { status: 400 });
  const expectedUsername = role === 'admin' ? process.env.ADMIN_USERNAME ?? 'admin@inventory.com' : process.env.VIEWER_USERNAME ?? 'viewer@inventory.com';
  const expectedPassword = role === 'admin' ? process.env.ADMIN_PASSWORD ?? 'password123' : process.env.VIEWER_PASSWORD ?? 'password123';
  if (username !== expectedUsername || password !== expectedPassword) return NextResponse.json({ message: 'Invalid username or password.' }, { status: 401 });
  await createSession(username, role as Role);
  return NextResponse.json({ username, role });
}
