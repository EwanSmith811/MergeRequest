import { neonAuth } from '@/lib/neonAuth';

type Context = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: Context) {
  const auth = neonAuth();
  if (!auth) return Response.json({ error: 'Account services are unavailable.' }, { status: 503 });
  const handlers = auth.handler();
  return request.method === 'GET' ? handlers.GET(request, context) : handlers.POST(request, context);
}

export { proxy as GET, proxy as POST };
