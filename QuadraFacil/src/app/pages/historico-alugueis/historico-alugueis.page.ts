import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon, IonButton, IonSelect, IonSelectOption, IonSegment, IonSegmentButton, IonLabel, IonRefresher, IonRefresherContent } from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline, timeOutline, personOutline, imageOutline, locationOutline, chevronBackOutline } from 'ionicons/icons';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { SolicitacaoModel } from 'src/app/model/solicitacao.model';
import { QuadraModel } from 'src/app/model/quadra.model';
import { SolicitacaoService } from 'src/app/services/solicitacao.service';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';
import { UsuarioService } from 'src/app/services/usuario.service';

@Component({
  selector: 'app-historico-alugueis',
  templateUrl: './historico-alugueis.page.html',
  styleUrls: ['./historico-alugueis.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, IonButton, IonSelect, IonSelectOption, IonSegment,
    IonSegmentButton, IonLabel, IonRefresher, IonRefresherContent, CommonModule, FormsModule]
})
export class HistoricoAlugueisPage {

  usuarioId = '';
  possuiQuadras = false;
  modo: 'MEUS' | 'RECEBIDOS' = 'MEUS';
  filtroStatus = 'TODOS';
  meusAlugueis: SolicitacaoModel[] = [];
  alugueisRecebidos: SolicitacaoModel[] = [];
  quadras: { [id: string]: QuadraModel } = {};
  fotos: { [id: string]: string } = {};
  nomesUsuarios: { [id: string]: string } = {};
  carregando = false;
  erroCarregamento = false;

  constructor(
    private solicitacaoService: SolicitacaoService,
    private quadraService: QuadraService,
    private fotoQuadraService: FotoQuadraService,
    private usuarioService: UsuarioService,
    private navController: NavController
  ) {
    addIcons({ calendarOutline, timeOutline, personOutline, imageOutline, locationOutline, chevronBackOutline });
  }

  ionViewWillEnter() {
    this.usuarioId = this.usuarioService.obterSessao().idUsuario;
    this.carregarAlugueis(true);
  }

  carregarAlugueis(definirPadrao = false, event?: any) {
    if (!this.usuarioId) {
      if (event) event.target.complete();
      return;
    }
    this.carregando = true;
    this.erroCarregamento = false;
    forkJoin({
      meus: this.solicitacaoService.listarPorSolicitante(this.usuarioId),
      recebidos: this.solicitacaoService.listarPorDono(this.usuarioId),
      minhasQuadras: this.quadraService.listarPorProprietario(this.usuarioId)
    }).subscribe({
      next: ({ meus, recebidos, minhasQuadras }) => {
        this.meusAlugueis = meus;
        this.alugueisRecebidos = recebidos;
        this.possuiQuadras = minhasQuadras.length > 0 || recebidos.length > 0;
        if (definirPadrao) this.modo = this.possuiQuadras ? 'RECEBIDOS' : 'MEUS';
        if (!this.possuiQuadras) this.modo = 'MEUS';
        this.quadras = {};
        this.fotos = {};
        this.nomesUsuarios = {};
        minhasQuadras.forEach(q => this.quadras[q.idQuadra] = q);
        this.carregarDetalhes([...meus, ...recebidos]);
        this.carregando = false;
        if (event) event.target.complete();
      },
      error: () => {
        this.carregando = false;
        this.erroCarregamento = true;
        if (event) event.target.complete();
      }
    });
  }

  carregarDetalhes(solicitacoes: SolicitacaoModel[]) {
    const idsQuadras = Array.from(new Set(solicitacoes.map(s => s.quadraId)));
    const idsUsuarios = Array.from(new Set([
      ...solicitacoes.map(s => s.solicitanteId),
      ...solicitacoes.map(s => s.donoId)
    ]));

    idsQuadras.forEach(id => {
      if (!this.quadras[id]) {
        this.quadraService.buscarPorId(id).pipe(catchError(() => of(null))).subscribe(q => {
          if (q) this.quadras[id] = q;
        });
      }
      this.fotoQuadraService.listarPorQuadra(id, 'FOTO').pipe(catchError(() => of([]))).subscribe(fotos => {
        if (fotos.length) this.fotos[id] = fotos[0].imagemBase64;
      });
    });

    idsUsuarios.forEach(id => {
      this.usuarioService.buscarPorId(id).pipe(catchError(() => of(null))).subscribe(usuario => {
        if (usuario) this.nomesUsuarios[id] = usuario.nomeUsuario;
      });
    });
  }

  get alugueisFiltrados(): SolicitacaoModel[] {
    const lista = this.modo === 'RECEBIDOS' ? this.alugueisRecebidos : this.meusAlugueis;
    return lista.filter(s => this.filtroStatus === 'TODOS' || s.status === this.filtroStatus)
      .sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
  }

  labelStatus(status: string): string {
    switch (status) {
      case 'ACEITA': return 'Confirmado';
      case 'RECUSADA': return 'Recusado';
      case 'CANCELADA': return 'Cancelado';
      default: return 'Pendente';
    }
  }

  formatarHora(hora: number): string {
    return String(hora).padStart(2, '0') + ':00';
  }

  formatarData(data: string): string {
    const partes = (data || '').substring(0, 10).split('-');
    return partes.length === 3 ? partes.reverse().join('/') : data;
  }

  irParaQuadra(id: string) {
    if (this.quadras[id]) this.navController.navigateForward(`/app/quadra/${id}`);
  }

  voltar() {
    this.navController.navigateBack('/app/conta');
  }
}
