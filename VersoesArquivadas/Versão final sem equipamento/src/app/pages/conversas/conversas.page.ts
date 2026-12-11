import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent, IonIcon, AlertController, ToastController
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { personCircleOutline, trashOutline } from 'ionicons/icons';

import { ConversaModel } from 'src/app/model/conversa.model';
import { ConversaService } from 'src/app/services/conversa.service';
import { MensagemService } from 'src/app/services/mensagem.service';
import { UsuarioModel } from 'src/app/model/usuario.model';
import { UsuarioService } from 'src/app/services/usuario.service';

interface ConversaExibicao {
  conversa: ConversaModel;
  outroUsuarioId: string;
  nomeOutroUsuario: string;
  fotoOutroUsuario: string;
  ultimaMensagem: string;
  ultimaMensagemEm: string;
  naoLidas: number;
}

@Component({
  selector: 'app-conversas',
  templateUrl: './conversas.page.html',
  styleUrls: ['./conversas.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon, CommonModule]
})
export class ConversasPage {

  usuarioAtual: UsuarioModel = new UsuarioModel();
  conversas: ConversaExibicao[] = [];
  carregando: boolean = true;

  constructor(
    private conversaService: ConversaService,
    private mensagemService: MensagemService,
    private usuarioService: UsuarioService,
    private navController: NavController,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ personCircleOutline, trashOutline });
  }

  ionViewWillEnter() {
    this.usuarioAtual = this.usuarioService.obterSessao();
    this.carregarConversas();
  }

  carregarConversas() {

    this.carregando = true;

    this.conversaService.listarPorUsuario(this.usuarioAtual.idUsuario).subscribe({
      next: (conversas) => {

        this.conversas = [];
        this.carregando = false;

        conversas.forEach(conversa => {

          const outroUsuarioId =
            conversa.usuario1Id === this.usuarioAtual.idUsuario
              ? conversa.usuario2Id
              : conversa.usuario1Id;

          const item: ConversaExibicao = {
            conversa,
            outroUsuarioId,
            nomeOutroUsuario: '',
            fotoOutroUsuario: '',
            ultimaMensagem: '',
            ultimaMensagemEm: conversa.criadoEm,
            naoLidas: 0
          };

          this.conversas.push(item);

          this.usuarioService.buscarPorId(outroUsuarioId).subscribe({
            next: (usuario) => {
              item.nomeOutroUsuario = usuario.nomeUsuario;
              item.fotoOutroUsuario = usuario.fotoPerfil;
            }
          });

          this.mensagemService.listarPorConversa(conversa.idConversa).subscribe({
            next: (mensagens) => {

              item.naoLidas = mensagens.filter(m =>
                m.remetenteId !== this.usuarioAtual.idUsuario &&
                !m.lida &&
                !m.excluida
              ).length;

              if (mensagens.length > 0) {

                const ultima = mensagens[mensagens.length - 1];

                const texto = ultima.excluida
                  ? 'Mensagem apagada'
                  : ultima.tipoMensagem === 'PEDIDO_ALUGUEL'
                    ? 'Pedido de aluguel'
                    : ultima.texto;

                item.ultimaMensagem =
                  ultima.remetenteId === this.usuarioAtual.idUsuario
                    ? 'Você: ' + texto
                    : texto;

                item.ultimaMensagemEm = ultima.criadoEm;

              } else {
                item.ultimaMensagem = 'Nenhuma mensagem ainda';
              }

              this.ordenarConversas();
            }
          });

        });

        this.ordenarConversas();
      },
      error: () => this.carregando = false
    });
  }

  ordenarConversas() {
    this.conversas.sort((a, b) =>
      new Date(b.ultimaMensagemEm).getTime() -
      new Date(a.ultimaMensagemEm).getTime()
    );
  }

  formatarHorario(data: string): string {

    if (!data) return '';

    const d = new Date(data);

    if (isNaN(d.getTime())) return '';

    if (d.toDateString() === new Date().toDateString()) {
      return d.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    }

    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit'
    });
  }

  async excluirConversa(event: Event, item: ConversaExibicao) {

    event.stopPropagation();

    const alert = await this.alertController.create({
      header: 'Excluir conversa?',
      message: 'A conversa será removida da sua lista. O outro usuário manterá o histórico.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {

            this.conversaService.ocultar(
              item.conversa.idConversa,
              this.usuarioAtual.idUsuario
            ).subscribe({
              next: () => {
                this.conversas = this.conversas.filter(c =>
                  c.conversa.idConversa !== item.conversa.idConversa
                );
              },
              error: () => this.exibirMensagem('Erro ao excluir conversa.')
            });

          }
        }
      ]
    });

    await alert.present();
  }

  irParaConversa(idConversa: string) {
    this.navController.navigateForward(`/app/conversa/${idConversa}`);
  }

  async exibirMensagem(texto: string) {
    const toast = await this.toastController.create({
      message: texto,
      duration: 2000
    });
    await toast.present();
  }
}