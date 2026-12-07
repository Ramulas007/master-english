export function isLiveExamRoute(pathname: string): boolean {
  if (/^\/exams\/mcq\/attempt\/[^/]+\/?$/.test(pathname)) return true;

  const segments = pathname.split('/').filter(Boolean);
  return segments.length === 2 && segments[0] === 'exams' && segments[1] !== 'mcq';
}
