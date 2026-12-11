import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon, IonRefresher, IonRefresherContent, IonSelect, IonSelectOption, IonInput, IonButton } from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { imageOutline, locationOutline, star, starOutline, closeCircleOutline } from 'ionicons/icons';
import { QuadraModel } from 'src/app/model/quadra.model';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';
import { AvaliacaoService } from 'src/app/services/avaliacao.service';
import { FavoritoService } from 'src/app/services/favorito.service';
import { UsuarioModel } from 'src/app/model/usuario.model';
import { UsuarioService } from 'src/app/services/usuario.service';
@Component({
  selector: 'app-pesquisar', templateUrl: './pesquisar.page.html', styleUrls: ['./pesquisar.page.scss'],
  standalone: true, imports: [IonContent,IonIcon,IonRefresher,IonRefresherContent,IonSelect,IonSelectOption,IonInput,IonButton,CommonModule,FormsModule]
})
export class PesquisarPage implements OnDestroy {
  todasQuadras: QuadraModel[] = [];
  quadrasFiltradas: QuadraModel[] = [];
  fotos: {[id:string]:string} = {};
  medias: {[id:string]:number} = {};
  quantidadesAvaliacoes: {[id:string]:number} = {};
  ordenacao = 'PADRAO';
  carregando = false;
  erroCarregamento = false;
  horaAtual = new Date().getHours();
  private intervaloHorario: any;
  usuario = new UsuarioModel();
  termoBusca = '';
  esporteSelecionado = 'TODOS';
  localizacaoSelecionada = 'TODAS';
  esportesDisponiveis = ['Futebol','Futsal','Vôlei','Basquete','Handebol','Tênis','Beach Tennis','Peteca','Futevôlei','Outros'];

  constructor(private quadraService: QuadraService, private fotoQuadraService: FotoQuadraService,
    private avaliacaoService: AvaliacaoService, private navController: NavController,
    private usuarioService: UsuarioService, public favoritoService: FavoritoService) {
    addIcons({imageOutline, locationOutline, star, starOutline, closeCircleOutline});
  }
  ionViewWillEnter() {
    this.usuario = this.usuarioService.obterSessao(); if (!this.possuiLocalizacao) this.localizacaoSelecionada = "TODAS";
    clearInterval(this.intervaloHorario);
    this.horaAtual = new Date().getHours();
    this.intervaloHorario = setInterval(() => this.horaAtual = new Date().getHours(), 30000);
    this.carregarQuadras();
    this.favoritoService.carregar().subscribe({error: () => this.favoritoService.exibirMensagem('Erro ao carregar favoritos.')});
  }
  ionViewWillLeave() { clearInterval(this.intervaloHorario); }
  ngOnDestroy() { clearInterval(this.intervaloHorario); }
  estaAberta(quadra: QuadraModel): boolean {
    if (quadra.situacao !== 'ATIVA') return false;
    const a = quadra.horaAbertura, f = quadra.horaFechamento;
    if (a === f) return false;
    return a < f ? this.horaAtual >= a && this.horaAtual < f : this.horaAtual >= a || this.horaAtual < f;
  }

  get possuiLocalizacao(): boolean { return !!(this.usuario.cep && this.usuario.cidade && this.usuario.estado); }
  normalizar(texto: string): string { return (texto || '').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim(); }
  correspondeLocalizacao(q: QuadraModel): boolean {
    if (this.localizacaoSelecionada === 'TODAS') return true;
    if (!this.possuiLocalizacao) return false;
    const estado = this.normalizar(q.estado) === this.normalizar(this.usuario.estado);
    return this.localizacaoSelecionada === 'ESTADO' ? estado : estado && this.normalizar(q.cidade) === this.normalizar(this.usuario.cidade);
  }
  irParaPerfil() { this.navController.navigateForward('/app/meu-perfil'); }
  limparFiltros() { this.termoBusca=''; this.esporteSelecionado='TODOS'; this.localizacaoSelecionada='TODAS'; this.ordenacao='PADRAO'; this.filtrarQuadras(); }

  carregarQuadras(event?: any) {
    this.carregando = true; this.erroCarregamento = false;
    this.quadraService.listarAtivas().subscribe({
      next: quadras => {
        this.todasQuadras = quadras; this.fotos={}; this.medias={}; this.quantidadesAvaliacoes={};
        this.filtrarQuadras(); this.carregando = false;
        quadras.forEach(q => {
          const id = q.idQuadra;
          this.fotoQuadraService.listarPorQuadra(id,'FOTO').subscribe({next: fotos => {if(fotos.length) this.fotos[id]=fotos[0].imagemBase64;}, error:()=>{}});
          this.avaliacaoService.listarPorQuadra(id).subscribe({next: avaliacoes => {
            this.quantidadesAvaliacoes[id]=avaliacoes.length;
            this.medias[id]=avaliacoes.length ? avaliacoes.reduce((s,a)=>s+a.nota,0)/avaliacoes.length : 0;
            if(this.ordenacao==='AVALIACAO') this.filtrarQuadras();
          }, error:()=>{}});
        });
        if(event) event.target.complete();
      },
      error:()=>{this.carregando=false;this.erroCarregamento=true;this.todasQuadras=[];this.quadrasFiltradas=[];if(event)event.target.complete();}
    });
  }
  filtrarQuadras() {
    this.quadrasFiltradas = this.todasQuadras.filter(q => {
      const termo = this.normalizar(this.termoBusca);
      return (!termo || this.normalizar(q.nome).includes(termo) || this.normalizar(q.endereco).includes(termo))
        && (this.esporteSelecionado === 'TODOS' || (q.esportes || []).includes(this.esporteSelecionado))
        && this.correspondeLocalizacao(q);
    });
    switch(this.ordenacao) {
      case 'AVALIACAO': this.quadrasFiltradas.sort((a,b)=>(this.medias[b.idQuadra]||0)-(this.medias[a.idQuadra]||0)||(this.quantidadesAvaliacoes[b.idQuadra]||0)-(this.quantidadesAvaliacoes[a.idQuadra]||0)); break;
      case 'MENOR_PRECO': this.quadrasFiltradas.sort((a,b)=>a.precoAluguel-b.precoAluguel); break;
      case 'MAIOR_PRECO': this.quadrasFiltradas.sort((a,b)=>b.precoAluguel-a.precoAluguel); break;
    }
  }
  recarregar(event:any) { this.carregarQuadras(event); this.favoritoService.carregar().subscribe({error:()=>{}}); }
  irParaQuadra(id:string) { this.navController.navigateForward('/app/quadra/'+id); }
}
