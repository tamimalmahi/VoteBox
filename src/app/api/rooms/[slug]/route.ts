import { handleGetRoom } from '@/lib/rooms-service';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
): Promise<Response> {
  const { slug } = await context.params;
  return handleGetRoom(request, slug);
}
