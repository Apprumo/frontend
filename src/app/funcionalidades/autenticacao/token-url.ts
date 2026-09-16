import type { ActivatedRouteSnapshot } from '@angular/router';

export function extrairTokenRedefinicao(snapshot: Pick<ActivatedRouteSnapshot, 'queryParamMap' | 'fragment'>): string {
  const daQuery = snapshot.queryParamMap.get('token')?.trim() ?? '';
  if (daQuery) {
    return daQuery;
  }
  const fragmento = snapshot.fragment?.trim() ?? '';
  if (!fragmento) {
    return '';
  }
  if (fragmento.startsWith('token=')) {
    return fragmento.slice('token='.length).trim();
  }
  return fragmento;
}
