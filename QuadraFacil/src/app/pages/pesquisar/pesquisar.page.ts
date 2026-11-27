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
  imageOutline, locationOutline,
  star, closeCircleOutline
} from 'ionicons/icons';

import { QuadraModel } from 'src/app/model/quadra.model';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';
import { AvaliacaoService } from 'src/app/services/avaliacao.service';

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

  todasQuadras: QuadraModel[] = [];
  quadrasFiltradas: QuadraModel[] = [];

  fotos: { [quadraId: string]: string } = {};
  medias: { [quadraId: string]: number } = {};
  quantidadesAvaliacoes: { [quadraId: string]: number } = {};

  termoBusca: string = '';
  esporteSelecionado: string = 'TODOS';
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
    this.carregarQuadras();
  }

  carregarQuadras() {

    this.quadraService.listarAtivas().subscribe({
      next: (quadras) => {

        this.todasQuadras = quadras;
        this.fotos = {};
        this.medias = {};
        this.quantidadesAvaliacoes = {};

        this.filtrarQuadras();

        quadras.forEach(quadra => {

          const id = quadra.idQuadra;

          // Carrega a foto principal
          this.fotoQuadraService.listarPorQuadra(id, 'FOTO').subscribe({
            next: (fotos) => {
              if (fotos && fotos.length > 0) {
                this.fotos[id] = fotos[0].imagemBase64;
              }
            }
          });

          // Carrega a média de avaliações
          this.avaliacaoService.listarPorQuadra(id).subscribe({
            next: (avaliacoes) => {

              this.quantidadesAvaliacoes[id] = avaliacoes.length;

              this.medias[id] = avaliacoes.length > 0
                ? avaliacoes.reduce((soma, a) => soma + a.nota, 0) / avaliacoes.length
                : 0;

              if (this.ordenacao === 'AVALIACAO') {
                this.filtrarQuadras();
              }

            }
          });

        });

      }
    });
  }

  filtrarQuadras() {

    const termo = (this.termoBusca || '').toLowerCase().trim();

    // Pesquisa por nome, endereço e esporte
    this.quadrasFiltradas = this.todasQuadras.filter(q => {

      const correspondeTexto =
        !termo ||
        (q.nome || '').toLowerCase().includes(termo) ||
        (q.endereco || '').toLowerCase().includes(termo);

      const correspondeEsporte =
        this.esporteSelecionado === 'TODOS' ||
        (q.esportes || []).includes(this.esporteSelecionado);

      return correspondeTexto && correspondeEsporte;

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
          a.precoAluguel - b.precoAluguel
        );
        break;

      case 'MAIOR_PRECO':
        this.quadrasFiltradas.sort((a, b) =>
          b.precoAluguel - a.precoAluguel
        );
        break;

    }
  }

  limparFiltros() {
    this.termoBusca = '';
    this.esporteSelecionado = 'TODOS';
    this.ordenacao = 'PADRAO';

    this.filtrarQuadras();
  }

  irParaQuadra(id: string) {
    this.navController.navigateForward(`/app/quadra/${id}`);
  }
}