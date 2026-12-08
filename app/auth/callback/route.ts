// Password recovery now uses emailed codes. Old provider links have expired.
export function GET() {
  return new Response(null, { status: 303, headers: { Location: '/auth?error=exchange-failed' } });
}
