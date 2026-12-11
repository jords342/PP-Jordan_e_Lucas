import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent,IonIcon,IonButton,IonRefresher,IonRefresherContent } from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { star,starOutline,imageOutline,locationOutline } from 'ionicons/icons';
import { forkJoin,of,switchMap,catchError,throwError } from 'rxjs';
import { QuadraModel } from 'src/app/model/quadra.model';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';
import { FavoritoService } from 'src/app/services/favorito.service';
import { UsuarioService } from 'src/app/services/usuario.service';
@Component({selector:'app-quadras-favoritas',templateUrl:'./quadras-favoritas.page.html',styleUrls:['./quadras-favoritas.page.scss'],standalone:true,imports:[IonContent,IonIcon,IonButton,IonRefresher,IonRefresherContent,CommonModule]})
export class QuadrasFavoritasPage {
  quadras: QuadraModel[]=[];
  fotos: {[id:string]:string}={};
  carregando=false;
  erroCarregamento=false;
  constructor(private quadraService:QuadraService,private fotoQuadraService:FotoQuadraService,private usuarioService:UsuarioService,private navController:NavController,public favoritoService:FavoritoService){addIcons({star,starOutline,imageOutline,locationOutline});}
  ionViewWillEnter(){this.carregarFavoritos();}
  get quadrasVisiveis(){return this.quadras.filter(q=>this.favoritoService.ehFavorita(q.idQuadra));}
  carregarFavoritos(event?:any){
    if(this.carregando){if(event)event.target.complete();return;}
    this.carregando=true;this.erroCarregamento=false;this.quadras=[];this.fotos={};
    const usuario=this.usuarioService.obterSessao();
    this.favoritoService.carregar().pipe(switchMap(ids=>ids.length?forkJoin(ids.map(id=>this.quadraService.buscarPorId(id).pipe(catchError(erro=>erro.status===404?of(null):throwError(()=>erro))))):of([] as (QuadraModel|null)[]))).subscribe({
      next:quadras=>{
        this.quadras=quadras.filter((q):q is QuadraModel=>q!==null).filter(q=>q.situacao==='ATIVA'||q.proprietarioId===usuario.idUsuario);
        this.carregando=false;
        this.quadras.forEach(q=>this.fotoQuadraService.listarPorQuadra(q.idQuadra,'FOTO').subscribe({next:fotos=>{if(fotos.length)this.fotos[q.idQuadra]=fotos[0].imagemBase64;},error:()=>{}}));
        if(event)event.target.complete();
      },error:()=>{this.carregando=false;this.erroCarregamento=true;if(event)event.target.complete();}
    });
  }
  removerFavorito(event:Event,id:string){event.stopPropagation();if(this.favoritoService.ehFavorita(id))this.favoritoService.alternar(id);}
  irParaQuadra(id:string){this.navController.navigateForward('/app/quadra/'+id);}
  voltar(){this.navController.navigateBack('/app/conta');}
}
