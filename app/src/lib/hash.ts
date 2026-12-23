export function scrollToDocHeading(id: string, behavior: ScrollBehavior = 'smooth'): boolean {
  if (!id || typeof document === 'undefined') return false;
  let decoded = id;
  try {
    decoded = decodeURIComponent(id);
  } catch {
    decoded = id;
  }
  const el = document.getElementById(decoded) ?? document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior, block: 'start' });
  el.classList.remove('docs-target-flash');
  void el.offsetWidth;
  el.classList.add('docs-target-flash');
  return true;
}
