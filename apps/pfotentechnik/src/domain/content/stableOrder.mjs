// Collection loader completion order is not an editorial ranking. Canonical
// identity supplies the final tie order before any explicit ranking is applied.
export function stableContentEntries(entries) {
  const key=entry=>String(entry.data?.slug??entry.id);
  return [...entries].sort((left,right)=>key(left)<key(right)?-1:key(left)>key(right)?1:0);
}
