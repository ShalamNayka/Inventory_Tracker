import { NextRequest, NextResponse } from 'next/server';
import { getItems } from '../../../lib/api';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const page = Number(params.get('page') ?? '1');
  const pageSize = Number(params.get('pageSize') ?? '25');
  const items = await getItems({
    search: params.get('q') ?? undefined,
    categoryId: params.get('categoryId') ?? undefined,
    lowStock: params.get('lowStock') === 'true',
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 25,
  });
  return NextResponse.json(items);
}
