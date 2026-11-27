import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonInput, IonIcon,
  IonSelect, IonSelectOption, IonButton
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  imageOutline,
  locationOutline,
  star,
  closeCircleOutline
} from 'ionicons/icons';

import { QuadraModel } from 'src/app/model/quadra.model';
import { UsuarioModel } from 'src/app/model/usuario.model';

import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';
import { AvaliacaoService } from 'src/app/services/avaliacao.service';
import { UsuarioService } from 'src/app/services/usuario.service';

@Component({
  selector: 'app-pesquisar',
  templateUrl: './pesquisar.page.html',
  styleUrls: ['./pesquisar.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonInput, IonIcon,
    IonSelect, IonSelectOption, IonButton,
    CommonModule, FormsModule
  ]
})
export class PesquisarPage {

  usuario: UsuarioModel = new UsuarioModel();

  todasQuadras: QuadraModel[] = [];
  quadrasFiltradas: QuadraModel[] = [];

  fotos: { [quadraId: string]: string } = {};
  medias: { [quadraId: string]: number } = {};
  quantidadesAvaliacoes: { [quadraId: string]: number } = {};

  carregando = false;
  erroCarregamento = false;

  termoBusca: string = '';
  esporteSelecionado: string = 'TODOS';
  localizacaoSelecionada: string = 'TODAS';
  ordenacao: string = 'PADRAO';

  esportesDisponiveis: string[] = [
    'Futebol',
    'Futsal',
    'Vôlei',
    'Basquete',
    'Handebol',
    'Tênis',
    'Beach Tennis',
    'Peteca',
    'Futevôlei',
    'Outros'
  ];

  constructor(
    private quadraService: QuadraService,
    private fotoQuadraService: FotoQuadraService,
    private avaliacaoService: AvaliacaoService,
    private usuarioService: UsuarioService,
    private navController: NavController
  ) {
    addIcons({
      imageOutline,
      locationOutline,
      star,
      closeCircleOutline
    });
  }

  ionViewWillEnter() {

    this.usuario = this.usuarioService.obterSessao();

    if (!this.possuiLocalizacao) {
      this.localizacaoSelecionada = 'TODAS';
    }

    this.carregarQuadras();
  }

  // ===== Localização =====

  get possuiLocalizacao(): boolean {

    return !!(
      this.usuario.cep &&
      this.usuario.cidade &&
      this.usuario.estado
    );
  }

  normalizar(texto: string): string {

    return (texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  correspondeLocalizacao(quadra: QuadraModel): boolean {

    if (this.localizacaoSelecionada === 'TODAS') {
      return true;
    }

    if (!this.possuiLocalizacao) {
      return false;
    }

    const mesmoEstado =
      this.normalizar(quadra.estado) ===
      this.normalizar(this.usuario.estado);

    const mesmaCidade =
      this.normalizar(quadra.cidade) ===
      this.normalizar(this.usuario.cidade);

    if (this.localizacaoSelecionada === 'CIDADE') {
      return mesmaCidade && mesmoEstado;
    }

    if (this.localizacaoSelecionada === 'ESTADO') {
      return mesmoEstado;
    }

    return true;
  }

  irParaPerfil() {
    this.navController.navigateForward('/app/meu-perfil');
  }

  // ===== Carregar quadras =====

  carregarQuadras() {

    this.carregando = true;
    this.erroCarregamento = false;

    this.quadraService.listarAtivas().subscribe({

      next: (quadras) => {

        this.todasQuadras = quadras;
        this.fotos = {};
        this.medias = {};
        this.quantidadesAvaliacoes = {};

        this.carregando = false;

        this.filtrarQuadras();

        quadras.forEach(quadra => {

          const id = quadra.idQuadra;

          // Foto principal

          this.fotoQuadraService
            .listarPorQuadra(id, 'FOTO')
            .subscribe({

              next: (fotos) => {

                if (fotos && fotos.length > 0) {
                  this.fotos[id] = fotos[0].imagemBase64;
                }

              },

              error: () => {}

            });

          // Avaliações

          this.avaliacaoService
            .listarPorQuadra(id)
            .subscribe({

              next: (avaliacoes) => {

                this.quantidadesAvaliacoes[id] =
                  avaliacoes.length;

                this.medias[id] = avaliacoes.length > 0
                  ? avaliacoes.reduce(
                      (soma, a) => soma + a.nota, 0
                    ) / avaliacoes.length
                  : 0;

                if (this.ordenacao === 'AVALIACAO') {
                  this.filtrarQuadras();
                }

              },

              error: () => {}

            });

        });

      },

      error: () => {

        this.carregando = false;
        this.erroCarregamento = true;

        this.todasQuadras = [];
        this.quadrasFiltradas = [];

      }

    });
  }

  // ===== Filtros =====

  filtrarQuadras() {

    const termo = this.normalizar(this.termoBusca);

    this.quadrasFiltradas = this.todasQuadras.filter(q => {

      // Pesquisa textual

      const correspondeTexto =
        !termo ||
        this.normalizar(q.nome).includes(termo) ||
        this.normalizar(q.endereco).includes(termo);

      // Categoria esportiva

      const correspondeEsporte =
        this.esporteSelecionado === 'TODOS' ||
        (q.esportes || []).includes(this.esporteSelecionado);

      // Localização

      const correspondeLocal =
        this.correspondeLocalizacao(q);

      return correspondeTexto &&
        correspondeEsporte &&
        correspondeLocal;

    });

    // Ordenação

    switch (this.ordenacao) {

      case 'AVALIACAO':

        this.quadrasFiltradas.sort((a, b) =>
          (this.medias[b.idQuadra] || 0) -
          (this.medias[a.idQuadra] || 0)
          ||
          (this.quantidadesAvaliacoes[b.idQuadra] || 0) -
          (this.quantidadesAvaliacoes[a.idQuadra] || 0)
        );

        break;

      case 'MENOR_PRECO':

        this.quadrasFiltradas.sort((a, b) =>
          Number(a.precoAluguel ?? 0) -
          Number(b.precoAluguel ?? 0)
        );

        break;

      case 'MAIOR_PRECO':

        this.quadrasFiltradas.sort((a, b) =>
          Number(b.precoAluguel ?? 0) -
          Number(a.precoAluguel ?? 0)
        );

        break;
    }
  }

  limparFiltros() {

    this.termoBusca = '';
    this.esporteSelecionado = 'TODOS';
    this.localizacaoSelecionada = 'TODAS';
    this.ordenacao = 'PADRAO';

    this.filtrarQuadras();
  }

  irParaQuadra(id: string) {
    this.navController.navigateForward(`/app/quadra/${id}`);
  }
}