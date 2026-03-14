import { channels } from '@/lib/data';

export async function GET() {
  return Response.json({ data: channels });
}
