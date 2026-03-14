import { matches } from '@/lib/data';

export async function GET() {
  return Response.json({ data: matches, source: 'Mock football API (replace with live provider)' });
}
