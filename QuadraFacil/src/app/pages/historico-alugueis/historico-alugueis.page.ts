import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonIcon, IonSelect, IonSelectOption,
  IonRefresher, IonRefresherContent, IonButton
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  calendarOutline, timeOutline, locationOutline,
  imageOutline, receiptOutline, chevronForwardOutline
} from 'ionicons/icons';

import { SolicitacaoModel } from 'src/app/model/solicitacao.model';
import { QuadraModel } from 'src/app/model/quadra.model';
import { SolicitacaoService } from 'src/app/services/solicitacao.service';
import { UsuarioService } from 'src/app/services/usuario.service';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';

@Component({
  selector: 'app-historico-alugueis',
  templateUrl: './historico-alugueis.page.html',
  styleUrls: ['./historico-alugueis.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonIcon, IonSelect, IonSelectOption,
    IonRefresher, IonRefresherContent, IonButton,
    CommonModule, FormsModule
  ]
})
export class HistoricoAlugueisPage {

  solicitacoes: SolicitacaoModel[] = [];
  solicitacoesFiltradas: SolicitacaoModel[] = [];

  quadras: { [id: string]: QuadraModel } = {};
  fotos: { [id: string]: string } = {};

  filtroStatus = 'TODOS';
  carregando = false;
  erroCarregamento = false;

  constructor(
    private solicitacaoService: SolicitacaoService,
    private usuarioService: UsuarioService,
    private quadraService: QuadraService,
    private fotoQuadraService: FotoQuadraService,
    private navController: NavController
  ) {
    addIcons({
      calendarOutline,
      timeOutline,
      locationOutline,
      imageOutline,
      receiptOutline,
      chevronForwardOutline
    });
  }

  ionViewWillEnter() {
    this.carregarHistorico();
  }

  carregarHistorico(event?: any) {

    const usuario = this.usuarioService.obterSessao();

    if (!usuario.idUsuario) {
      this.solicitacoes = [];
      this.solicitacoesFiltradas = [];
      if (event) event.target.complete();
      return;
    }

    this.carregando = true;
    this.erroCarregamento = false;

    this.solicitacaoService.listarPorSolicitante(
      usuario.idUsuario
    ).subscribe({

      next: (solicitacoes) => {

        this.solicitacoes = solicitacoes;
        this.quadras = {};
        this.fotos = {};

        this.filtrarSolicitacoes();

        const idsQuadras = [...new Set(
          solicitacoes.map(s => s.quadraId)
        )];

        idsQuadras.forEach(id => {

          this.quadraService.buscarPorId(id).subscribe({
            next: (quadra) => {
              this.quadras[id] = quadra;
            },
            error: () => {}
          });

          this.fotoQuadraService.listarPorQuadra(id, 'FOTO').subscribe({
            next: (fotos) => {
              if (fotos.length > 0) {
                this.fotos[id] = fotos[0].imagemBase64;
              }
            },
            error: () => {}
          });

        });

        this.carregando = false;

        if (event) event.target.complete();
      },

      error: () => {
        this.carregando = false;
        this.erroCarregamento = true;
        this.solicitacoes = [];
        this.solicitacoesFiltradas = [];

        if (event) event.target.complete();
      }

    });
  }

  filtrarSolicitacoes() {

    this.solicitacoesFiltradas = this.solicitacoes
      .filter(s =>
        this.filtroStatus === 'TODOS' ||
        s.status === this.filtroStatus
      )
      .sort((a, b) =>
        (b.criadoEm || '').localeCompare(a.criadoEm || '')
      );
  }

  textoStatus(solicitacao: SolicitacaoModel): string {

    switch (solicitacao.status) {

      case 'PENDENTE':
        return 'Pendente';

      case 'ACEITA':
        return 'Confirmado';

      case 'RECUSADA':
        return 'Recusado';

      case 'CANCELADA':
        return 'Cancelado';

      default:
        return solicitacao.status;
    }
  }

  formatarData(data: string): string {
    if (!data) return '';

    const partes = data.split('-');

    if (partes.length !== 3) return data;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  formatarHora(hora: number): string {
    return String(hora).padStart(2, '0') + ':00';
  }

  irParaQuadra(id: string) {
    if (this.quadras[id]) {
      this.navController.navigateForward(`/app/quadra/${id}`);
    }
  }

  voltar() {
    this.navController.navigateBack('/app/conta');
  }

}