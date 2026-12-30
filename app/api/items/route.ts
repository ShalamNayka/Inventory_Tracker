import { NextRequest, NextResponse } from 'next/server';
import { getItems } from '../../../lib/api';
import { getSession } from '../../../lib/auth';

export async function GET(request: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ message: 'Sign in to view inventory.' }, { status: 401 });
  const params = request.nextUrl.searchParams;
  const page = Number(params.get('page') ?? '1');
  const pageSize = Number(params.get('pageSize') ?? '25');
  const minPrice = params.get('minPrice');
  const maxPrice = params.get('maxPrice');
  const parsedMinPrice = minPrice === null || minPrice === '' ? undefined : Number(minPrice);
  const parsedMaxPrice = maxPrice === null || maxPrice === '' ? undefined : Number(maxPrice);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100 || (parsedMinPrice !== undefined && (!Number.isFinite(parsedMinPrice) || parsedMinPrice < 0)) || (parsedMaxPrice !== undefined && (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0)) || (parsedMinPrice !== undefined && parsedMaxPrice !== undefined && parsedMinPrice > parsedMaxPrice)) {
    return NextResponse.json({ message: 'Invalid pagination or price filter.' }, { status: 400 });
  }
  try {
    const items = await getItems({
      search: params.get('q') ?? undefined,
      categoryId: params.get('categoryId') ?? undefined,
      lowStock: params.get('lowStock') === 'true',
      minPrice: parsedMinPrice,
      maxPrice: parsedMaxPrice,
      page,
      pageSize,
    });
    return NextResponse.json(items);
  } catch {
    return NextResponse.json({ message: 'Unable to load inventory.' }, { status: 500 });
  }
}
