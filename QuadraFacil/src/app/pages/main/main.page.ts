import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonIcon,
  IonRefresher, IonRefresherContent,
  IonSelect, IonSelectOption
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { imageOutline, locationOutline, star } from 'ionicons/icons';

import { QuadraModel } from 'src/app/model/quadra.model';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';
import { AvaliacaoService } from 'src/app/services/avaliacao.service';

@Component({
  selector: 'app-main',
  templateUrl: './main.page.html',
  styleUrls: ['./main.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonIcon,
    IonRefresher, IonRefresherContent,
    IonSelect, IonSelectOption,
    CommonModule, FormsModule
  ]
})
export class MainPage {

  todasQuadras: QuadraModel[] = [];
  quadras: QuadraModel[] = [];

  fotos: { [quadraId: string]: string } = {};
  medias: { [quadraId: string]: number } = {};
  quantidadesAvaliacoes: { [quadraId: string]: number } = {};

  ordenacao: string = 'PADRAO';

  constructor(
    private quadraService: QuadraService,
    private fotoQuadraService: FotoQuadraService,
    private avaliacaoService: AvaliacaoService,
    private navController: NavController
  ) {
    addIcons({ imageOutline, locationOutline, star });
  }

  ionViewWillEnter() {
    this.carregarQuadras();
  }

  carregarQuadras(event?: any) {
    this.quadraService.listarAtivas().subscribe({
      next: (quadras) => {

        this.todasQuadras = quadras;
        this.fotos = {};
        this.medias = {};
        this.quantidadesAvaliacoes = {};

        this.ordenarQuadras();

        quadras.forEach(quadra => {

          const id = quadra.idQuadra;

          // Carrega a foto principal
          this.fotoQuadraService.listarPorQuadra(id, 'FOTO').subscribe({
            next: (fotos) => {
              if (fotos.length > 0) {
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
                this.ordenarQuadras();
              }

            }
          });

        });

        if (event) event.target.complete();
      },
      error: () => {
        if (event) event.target.complete();
      }
    });
  }

  ordenarQuadras() {

    this.quadras = [...this.todasQuadras];

    switch (this.ordenacao) {

      case 'AVALIACAO':
        this.quadras.sort((a, b) =>
          (this.medias[b.idQuadra] || 0) -
          (this.medias[a.idQuadra] || 0)
          ||
          (this.quantidadesAvaliacoes[b.idQuadra] || 0) -
          (this.quantidadesAvaliacoes[a.idQuadra] || 0)
        );
        break;

      case 'MENOR_PRECO':
        this.quadras.sort((a, b) =>
          a.precoAluguel - b.precoAluguel
        );
        break;

      case 'MAIOR_PRECO':
        this.quadras.sort((a, b) =>
          b.precoAluguel - a.precoAluguel
        );
        break;

    }
  }

  recarregar(event: any) {
    this.carregarQuadras(event);
  }

  irParaQuadra(id: string) {
    this.navController.navigateForward(`/app/quadra/${id}`);
  }
}