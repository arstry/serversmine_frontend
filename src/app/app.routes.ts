import { Routes } from '@angular/router';

// Pages load on demand; the tab is part of the address, so it can be linked to
export const routes: Routes = [
  {
    path: '',
    title: 'Recursos · Painel Minecraft',
    loadComponent: () =>
      import('./components/resources-page/resources-page').then((m) => m.ResourcesPage),
  },
  { path: 'servers/:name', redirectTo: 'servers/:name/players' },
  {
    path: 'servers/:name/:tab',
    title: 'Servidor · Painel Minecraft',
    loadComponent: () => import('./components/server-page/server-page').then((m) => m.ServerPage),
  },
  { path: '**', redirectTo: '' },
];
