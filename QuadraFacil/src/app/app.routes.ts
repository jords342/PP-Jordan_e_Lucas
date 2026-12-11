import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'cadastro',
    loadComponent: () => import('./pages/cadastro/cadastro.page').then(m => m.CadastroPage)
  },
  {
    path: 'esqueceu-senha',
    loadComponent: () => import('./pages/esqueceu-senha/esqueceu-senha.page').then(m => m.EsqueceuSenhaPage)
  },
  {
    path: 'app',
    loadComponent: () => import('./pages/tabs/tabs.page').then(m => m.TabsPage),
    children: [
      {
        path: 'main',
        loadComponent: () => import('./pages/main/main.page').then(m => m.MainPage)
      },
      {
        path: 'pesquisar',
        loadComponent: () => import('./pages/pesquisar/pesquisar.page').then(m => m.PesquisarPage)
      },
      {
        path: 'conta',
        loadComponent: () => import('./pages/conta/conta.page').then(m => m.ContaPage)
      },
      {
        path: 'meu-perfil',
        loadComponent: () => import('./pages/meu-perfil/meu-perfil.page').then(m => m.MeuPerfilPage)
      },
      {
        path: 'minhas-quadras',
        loadComponent: () => import('./pages/minhas-quadras/minhas-quadras.page').then(m => m.MinhasQuadrasPage)
      },
      {
        path: 'conversas',
        loadComponent: () => import('./pages/conversas/conversas.page').then(m => m.ConversasPage)
      },
      {
        path: 'historico-alugueis',
        loadComponent: () => import('./pages/historico-alugueis/historico-alugueis.page').then(m => m.HistoricoAlugueisPage)
      },
      {
        path: 'conversa/:id',
        loadComponent: () => import('./pages/conversa/conversa.page').then(m => m.ConversaPage)
      },
      {
        path: 'criar-quadra',
        loadComponent: () => import('./pages/criar-quadra/criar-quadra.page').then(m => m.CriarQuadraPage)
      },
      {
        path: 'quadras-pendentes',
        loadComponent: () => import('./pages/quadras-pendentes/quadras-pendentes.page').then(m => m.QuadrasPendentesPage)
      },
      {
        path: 'comentar/:quadraId',
        loadComponent: () => import('./pages/comentar/comentar.page').then(m => m.ComentarPage)
      },
      {
        path: 'quadra/:id',
        loadComponent: () => import('./pages/quadra/quadra.page').then(m => m.QuadraPage)
      },
      {
        path: 'disponibilidade/:quadraId',
        loadComponent: () => import('./pages/disponibilidade/disponibilidade.page').then(m => m.DisponibilidadePage)
      },
      {
        path: 'editar-quadra/:id',
        loadComponent: () => import('./pages/editar-quadra/editar-quadra.page').then(m => m.EditarQuadraPage)
      },
      { path: '', redirectTo: 'main', pathMatch: 'full' }
    ]
  }
];