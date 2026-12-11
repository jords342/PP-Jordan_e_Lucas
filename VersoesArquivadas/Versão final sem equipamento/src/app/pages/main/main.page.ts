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
@Component({
  selector: 'app-main', templateUrl: './main.page.html', styleUrls: ['./main.page.scss'],
  standalone: true, imports: [IonContent,IonIcon,IonRefresher,IonRefresherContent,IonSelect,IonSelectOption,IonInput,IonButton,CommonModule,FormsModule]
})
export class MainPage implements OnDestroy {
  todasQuadras: QuadraModel[] = [];
  quadras: QuadraModel[] = [];
  fotos: {[id:string]:string} = {};
  medias: {[id:string]:number} = {};
  quantidadesAvaliacoes: {[id:string]:number} = {};
  ordenacao = 'PADRAO';
  carregando = false;
  erroCarregamento = false;
  horaAtual = new Date().getHours();
  private intervaloHorario: any;

  constructor(private quadraService: QuadraService, private fotoQuadraService: FotoQuadraService,
    private avaliacaoService: AvaliacaoService, private navController: NavController,
     public favoritoService: FavoritoService) {
    addIcons({imageOutline, locationOutline, star, starOutline, closeCircleOutline});
  }
  ionViewWillEnter() {
    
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


  carregarQuadras(event?: any) {
    this.carregando = true; this.erroCarregamento = false;
    this.quadraService.listarAtivas().subscribe({
      next: quadras => {
        this.todasQuadras = quadras; this.fotos={}; this.medias={}; this.quantidadesAvaliacoes={};
        this.ordenarQuadras(); this.carregando = false;
        quadras.forEach(q => {
          const id = q.idQuadra;
          this.fotoQuadraService.listarPorQuadra(id,'FOTO').subscribe({next: fotos => {if(fotos.length) this.fotos[id]=fotos[0].imagemBase64;}, error:()=>{}});
          this.avaliacaoService.listarPorQuadra(id).subscribe({next: avaliacoes => {
            this.quantidadesAvaliacoes[id]=avaliacoes.length;
            this.medias[id]=avaliacoes.length ? avaliacoes.reduce((s,a)=>s+a.nota,0)/avaliacoes.length : 0;
            if(this.ordenacao==='AVALIACAO') this.ordenarQuadras();
          }, error:()=>{}});
        });
        if(event) event.target.complete();
      },
      error:()=>{this.carregando=false;this.erroCarregamento=true;this.todasQuadras=[];this.quadras=[];if(event)event.target.complete();}
    });
  }
  ordenarQuadras() {
    this.quadras = [...this.todasQuadras];
    switch(this.ordenacao) {
      case 'AVALIACAO': this.quadras.sort((a,b)=>(this.medias[b.idQuadra]||0)-(this.medias[a.idQuadra]||0)||(this.quantidadesAvaliacoes[b.idQuadra]||0)-(this.quantidadesAvaliacoes[a.idQuadra]||0)); break;
      case 'MENOR_PRECO': this.quadras.sort((a,b)=>a.precoAluguel-b.precoAluguel); break;
      case 'MAIOR_PRECO': this.quadras.sort((a,b)=>b.precoAluguel-a.precoAluguel); break;
    }
  }
  recarregar(event:any) { this.carregarQuadras(event); this.favoritoService.carregar().subscribe({error:()=>{}}); }
  irParaQuadra(id:string) { this.navController.navigateForward('/app/quadra/'+id); }
}
