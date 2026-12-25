import { handleCreateRoom } from '@/lib/rooms-service';

export async function POST(request: Request): Promise<Response> {
  return handleCreateRoom(request);
}
