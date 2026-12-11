import { Component, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonIcon, IonButton, ToastController } from '@ionic/angular/standalone';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { imageOutline, star, starOutline, chevronBackOutline, chevronForwardOutline, createOutline, locationOutline, personOutline, chatbubbleEllipsesOutline, calendarOutline, trashOutline, documentTextOutline, closeOutline, timeOutline, mapOutline } from 'ionicons/icons';
import { EquipamentoModel } from 'src/app/model/equipamento.model';
import { QuadraModel } from 'src/app/model/quadra.model';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraModel } from 'src/app/model/foto-quadra.model';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';
import { UsuarioService } from 'src/app/services/usuario.service';
import { AvaliacaoModel } from 'src/app/model/avaliacao.model';
import { AvaliacaoService } from 'src/app/services/avaliacao.service';
import { ConversaService } from 'src/app/services/conversa.service';
import { ConversaModel } from 'src/app/model/conversa.model';
import { FavoritoService } from 'src/app/services/favorito.service';

@Component({selector:'app-quadra',templateUrl:'./quadra.page.html',styleUrls:['./quadra.page.scss'],standalone:true,imports:[IonContent,IonIcon,IonButton,CommonModule]})
export class QuadraPage implements OnDestroy {
  @ViewChild('carrossel') carrosselElement!: ElementRef<HTMLDivElement>;
  quadra=new QuadraModel();
  fotos:FotoQuadraModel[]=[];
  nomeProprietario='';
  usuarioAtualId='';
  usuarioAtualEhModerador=false;
  avaliacoes:AvaliacaoModel[]=[];
  nomesAvaliadores:{[id:string]:string}={};
  usuarioJaAvaliou=false;
  media=0;
  mediaArredondada=0;
  avaliacaoDoUsuario:AvaliacaoModel|null=null;
  modalAberto=false;
  fotoAtualIndex=0;
  modalDocumentosAberto=false;
  documentos:FotoQuadraModel[]=[];
  carregandoDocumentos=false;
  horaAtual=new Date().getHours();
  private intervaloHorario:any;
  constructor(private route:ActivatedRoute,private navController:NavController,private quadraService:QuadraService,private fotoQuadraService:FotoQuadraService,private usuarioService:UsuarioService,private avaliacaoService:AvaliacaoService,private conversaService:ConversaService,private toastController:ToastController,public favoritoService:FavoritoService){
    addIcons({imageOutline,star,starOutline,chevronBackOutline,chevronForwardOutline,createOutline,locationOutline,personOutline,chatbubbleEllipsesOutline,calendarOutline,trashOutline,documentTextOutline,closeOutline,timeOutline,mapOutline});
  }
  ionViewWillEnter(){
    const usuario=this.usuarioService.obterSessao();
    this.usuarioAtualId=usuario?usuario.idUsuario:'';
    this.usuarioAtualEhModerador=usuario?usuario.papel==='MODERADOR':false;
    clearInterval(this.intervaloHorario);
    this.horaAtual=new Date().getHours();
    this.intervaloHorario=setInterval(()=>this.horaAtual=new Date().getHours(),30000);
    const id=this.route.snapshot.paramMap.get('id');
    if(id){this.fotoAtualIndex=0;this.carregarQuadra(id);}
    this.favoritoService.carregar().subscribe({error:()=>this.exibirMensagem('Erro ao carregar favoritos.')});
  }
  ionViewWillLeave(){clearInterval(this.intervaloHorario);}
  ngOnDestroy(){clearInterval(this.intervaloHorario);}
  get equipamentosInclusos(): EquipamentoModel[] {
    return (this.quadra.equipamentos || []).filter(e => e.incluso);
  }

  get equipamentosAdicionais(): EquipamentoModel[] {
    return (this.quadra.equipamentos || []).filter(e => !e.incluso);
  }

  get estaAberta():boolean{
    if(this.quadra.situacao!=='ATIVA')return false;
    const a=this.quadra.horaAbertura,f=this.quadra.horaFechamento;
    if(a===f)return false;
    return a<f?this.horaAtual>=a&&this.horaAtual<f:this.horaAtual>=a||this.horaAtual<f;
  }
  formatarHora(hora:number){return String(hora).padStart(2,'0')+':00';}
  abrirMapa(){
    const endereco=(this.quadra.endereco||'').trim();
    if(!endereco){this.exibirMensagem('Endereço não cadastrado.');return;}
    window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(endereco),'_blank','noopener,noreferrer');
  }
  carregarQuadra(id:string){this.quadraService.buscarPorId(id).subscribe({next:quadra=>{this.quadra=quadra;this.carregarProprietario(quadra.proprietarioId);this.carregarFotos(id);this.carregarAvaliacoes(id);}});}
  carregarFotos(id:string){this.fotoQuadraService.listarPorQuadra(id,'FOTO').subscribe({next:fotos=>{this.fotos=fotos;this.fotoAtualIndex=0;}});}
  proximaFoto(){if(this.fotoAtualIndex<this.fotos.length-1){this.fotoAtualIndex++;this.irParaSlide(this.fotoAtualIndex);}}
  fotoAnterior(){if(this.fotoAtualIndex>0){this.fotoAtualIndex--;this.irParaSlide(this.fotoAtualIndex);}}
  irParaSlide(index:number){if(this.carrosselElement){const el=this.carrosselElement.nativeElement;el.scrollTo({left:index*el.clientWidth,behavior:'smooth'});}}
  aoRolarCarrossel(){if(this.carrosselElement){const el=this.carrosselElement.nativeElement;this.fotoAtualIndex=Math.round(el.scrollLeft/(el.clientWidth||1));}}
  carregarProprietario(id:string){this.usuarioService.buscarPorId(id).subscribe({next:usuario=>this.nomeProprietario=usuario.nomeUsuario});}
  carregarAvaliacoes(id:string){
    const usuario=this.usuarioService.obterSessao();
    this.avaliacaoService.listarPorQuadra(id).subscribe({next:avaliacoes=>{
      this.avaliacoes=avaliacoes;
      this.avaliacaoDoUsuario=avaliacoes.find(a=>a.usuarioId===usuario.idUsuario)||null;
      this.usuarioJaAvaliou=this.avaliacaoDoUsuario!==null;
      this.media=avaliacoes.length?avaliacoes.reduce((s,a)=>s+a.nota,0)/avaliacoes.length:0;
      this.mediaArredondada=Math.round(this.media);
      avaliacoes.forEach(a=>{if(!this.nomesAvaliadores[a.usuarioId])this.usuarioService.buscarPorId(a.usuarioId).subscribe({next:u=>this.nomesAvaliadores[a.usuarioId]=u.nomeUsuario});});
    }});
  }
  enviarMensagem(){
    const usuario=this.usuarioService.obterSessao();
    if(!usuario||!usuario.idUsuario){this.exibirMensagem('Faça login para enviar mensagens.');return;}
    this.conversaService.iniciar(usuario.idUsuario,this.quadra.proprietarioId).subscribe({
      next:(c:ConversaModel)=>this.navController.navigateForward('/app/conversa/'+c.idConversa),
      error:()=>this.exibirMensagem('Erro ao abrir conversa.')
    });
  }
  irParaDisponibilidade(){this.navController.navigateForward('/app/disponibilidade/'+this.quadra.idQuadra);}
  irParaEditar(){this.navController.navigateForward('/app/editar-quadra/'+this.quadra.idQuadra);}
  excluirAvaliacao(){if(!this.avaliacaoDoUsuario)return;this.avaliacaoService.excluir(this.avaliacaoDoUsuario.idAvaliacao).subscribe({next:()=>{this.exibirMensagem('Avaliação excluída com sucesso.');this.carregarAvaliacoes(this.quadra.idQuadra);},error:()=>this.exibirMensagem('Erro ao excluir avaliação.')});}
  abrirFotos(){this.modalAberto=true;}
  fecharFotos(){this.modalAberto=false;}
  abrirDocumentos(){
    if(!this.quadra.idQuadra)return;
    this.documentos=[];this.carregandoDocumentos=true;this.modalDocumentosAberto=true;
    this.fotoQuadraService.listarPorQuadra(this.quadra.idQuadra,'DOCUMENTO').subscribe({next:docs=>{this.documentos=docs||[];this.carregandoDocumentos=false;},error:()=>{this.documentos=[];this.carregandoDocumentos=false;this.exibirMensagem('Erro ao carregar documentos.');}});
  }
  fecharDocumentos(){this.modalDocumentosAberto=false;this.documentos=[];}
  excluirQuadra(){this.quadraService.excluir(this.quadra.idQuadra).subscribe({next:()=>{this.exibirMensagem('Quadra excluída com sucesso.');this.navController.navigateBack('/app/main');},error:()=>this.exibirMensagem('Erro ao excluir quadra.')});}
  irParaComentar(){this.navController.navigateForward('/app/comentar/'+this.quadra.idQuadra);}
  async exibirMensagem(texto:string){const toast=await this.toastController.create({message:texto,duration:2000});toast.present();}
}
