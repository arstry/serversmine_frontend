import { Routes } from '@angular/router';

// Pages load on demand, so the first paint only needs Taiga's core
export const routes: Routes = [
  {
    path: '',
    title: 'Servidores',
    loadComponent: () => import('./components/server-list/server-list').then((m) => m.ServerList),
  },
  {
    path: 'servers/:name',
    title: 'Servidor',
    loadComponent: () => import('./components/server-detail/server-detail').then((m) => m.ServerDetail),
  },
  {
    path: 'servers/:name/addons',
    title: 'Plugins e mods',
    loadComponent: () => import('./components/addon-manager/addon-manager').then((m) => m.AddonManager),
  },
  { path: '**', redirectTo: '' },
];
