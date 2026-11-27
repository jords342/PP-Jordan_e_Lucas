import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder, FormGroup, Validators,
  ReactiveFormsModule, FormsModule
} from '@angular/forms';
import {
  IonContent, IonInput, IonButton,
  IonIcon, ToastController
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  personCircleOutline,
  locationOutline
} from 'ionicons/icons';

import { UsuarioModel } from 'src/app/model/usuario.model';
import { UsuarioService } from 'src/app/services/usuario.service';
import { CepService } from 'src/app/services/cep.service';

@Component({
  selector: 'app-meu-perfil',
  templateUrl: './meu-perfil.page.html',
  styleUrls: ['./meu-perfil.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonInput, IonButton,
    IonIcon, CommonModule, FormsModule,
    ReactiveFormsModule
  ]
})
export class MeuPerfilPage {

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  formGroup: FormGroup;
  usuarioAtual: UsuarioModel = new UsuarioModel();
  fotoPerfilPreview: string = '';

  cidade: string = '';
  estado: string = '';
  cepValidado: string = '';
  erroCep: string = '';

  consultandoCep = false;
  salvando = false;

  constructor(
    private formBuilder: FormBuilder,
    private usuarioService: UsuarioService,
    private navController: NavController,
    private toastController: ToastController,
    private cepService: CepService
  ) {
    addIcons({
      cameraOutline,
      personCircleOutline,
      locationOutline
    });

    this.formGroup = this.formBuilder.group({
      nomeUsuario: ['', [
        Validators.required,
        Validators.minLength(3)
      ]],
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      cep: ['', [
        Validators.pattern(/^\d{5}-?\d{3}$/)
      ]]
    });

    this.formGroup.get('cep')?.valueChanges.subscribe(valor => {

      if (
        this.cepService.normalizarCep(valor) !== this.cepValidado
      ) {
        this.limparLocalizacao();
      }

    });
  }

  ionViewWillEnter() {
    this.carregarDadosUsuario();
  }

  carregarDadosUsuario() {

    this.usuarioAtual = this.usuarioService.obterSessao();

    if (!this.usuarioAtual.idUsuario) return;

    this.limparLocalizacao();

    if (
      this.usuarioAtual.cep &&
      this.usuarioAtual.cidade &&
      this.usuarioAtual.estado
    ) {
      this.cepValidado = this.cepService.normalizarCep(
        this.usuarioAtual.cep
      );

      this.cidade = this.usuarioAtual.cidade;
      this.estado = this.usuarioAtual.estado;
    }

    this.formGroup.patchValue({
      nomeUsuario: this.usuarioAtual.nomeUsuario,
      email: this.usuarioAtual.email,
      cep: this.usuarioAtual.cep || ''
    });

    this.fotoPerfilPreview = this.usuarioAtual.fotoPerfil || '';
  }

  // ===== Localização =====

  limparLocalizacao() {
    this.cepValidado = '';
    this.cidade = '';
    this.estado = '';
    this.erroCep = '';
  }

  get cepConfirmado(): boolean {

    return !!this.cepValidado &&
      this.cepService.normalizarCep(this.formGroup.value.cep)
      === this.cepValidado;
  }

  get podeSalvar(): boolean {

    const cep = (this.formGroup.value.cep || '').trim();

    return this.formGroup.valid &&
      !this.consultandoCep &&
      !this.salvando &&
      (!cep || this.cepConfirmado);
  }

  consultarCep() {

    if (this.consultandoCep) return;

    const cep = this.cepService.normalizarCep(
      this.formGroup.value.cep
    );

    if (cep.length !== 8 || this.formGroup.get('cep')?.invalid) {
      this.erroCep = 'Informe um CEP válido.';
      return;
    }

    this.limparLocalizacao();
    this.consultandoCep = true;

    this.cepService.consultar(cep).subscribe({

      next: (resposta) => {

        this.consultandoCep = false;

        if (
          this.cepService.normalizarCep(this.formGroup.value.cep)
          !== cep
        ) return;

        this.cepValidado = cep;
        this.cidade = resposta.localidade;
        this.estado = resposta.uf;

        this.formGroup.patchValue({
          cep: resposta.cep
        });

      },

      error: () => {

        this.consultandoCep = false;

        if (
          this.cepService.normalizarCep(this.formGroup.value.cep)
          === cep
        ) {
          this.erroCep = 'CEP não encontrado ou serviço indisponível.';
        }

      }

    });
  }

  removerLocalizacao() {

    this.limparLocalizacao();

    this.formGroup.patchValue({
      cep: ''
    });
  }

  // ===== Foto de perfil =====

  selecionarFoto() {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: any) {

    const file = event.target.files[0];

    if (file) {

      const reader = new FileReader();

      reader.onload = () => {
        this.fotoPerfilPreview = reader.result as string;
      };

      reader.readAsDataURL(file);
    }
  }

  // ===== Salvar =====

  salvar() {

    if (!this.podeSalvar || !this.usuarioAtual.idUsuario) return;

    const usuarioAtualizado: UsuarioModel = {
      ...this.usuarioAtual,
      nomeUsuario: this.formGroup.value.nomeUsuario,
      email: this.formGroup.value.email,
      fotoPerfil: this.fotoPerfilPreview,
      cep: this.cepConfirmado ? this.formGroup.value.cep : '',
      cidade: this.cepConfirmado ? this.cidade : '',
      estado: this.cepConfirmado ? this.estado : ''
    };

    this.salvando = true;

    this.usuarioService.alterar(usuarioAtualizado).subscribe({

      next: (usuario) => {

        this.salvando = false;

        this.usuarioService.salvarSessao(usuario);

        this.exibirMensagem('Perfil atualizado com sucesso!');

        this.navController.navigateBack('/app/conta');

      },

      error: () => {

        this.salvando = false;

        this.exibirMensagem('Erro ao atualizar perfil.');

      }

    });
  }

  irParaEsqueceuSenha() {
    this.navController.navigateForward('/esqueceu-senha');
  }

  async exibirMensagem(texto: string) {

    const toast = await this.toastController.create({
      message: texto,
      duration: 2000
    });

    toast.present();
  }
}