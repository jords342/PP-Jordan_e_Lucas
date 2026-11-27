import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder, FormGroup, Validators,
  ReactiveFormsModule, FormsModule
} from '@angular/forms';
import {
  IonContent, IonInput, IonButton, IonIcon,
  IonSelect, IonSelectOption, ToastController
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  cameraOutline, documentAttachOutline, locationOutline
} from 'ionicons/icons';
import { forkJoin, Observable } from 'rxjs';

import { QuadraModel } from 'src/app/model/quadra.model';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraModel } from 'src/app/model/foto-quadra.model';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';
import { UsuarioService } from 'src/app/services/usuario.service';
import { CepService } from 'src/app/services/cep.service';

@Component({
  selector: 'app-criar-quadra',
  templateUrl: './criar-quadra.page.html',
  styleUrls: ['./criar-quadra.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonInput, IonButton, IonIcon,
    IonSelect, IonSelectOption, CommonModule,
    FormsModule, ReactiveFormsModule
  ]
})
export class CriarQuadraPage {

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('docInput') docInput!: ElementRef<HTMLInputElement>;

  formGroup: FormGroup;

  fotos: string[] = [];
  documentos: string[] = [];

  consultandoCep = false;
  cepValidado = '';
  cidade = '';
  estado = '';
  bairro = '';
  logradouro = '';
  erroCep = '';

  horasDisponiveis: number[] = Array.from(
    { length: 24 }, (_, i) => i
  );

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
    private formBuilder: FormBuilder,
    private toastController: ToastController,
    private navController: NavController,
    private quadraService: QuadraService,
    private fotoQuadraService: FotoQuadraService,
    private usuarioService: UsuarioService,
    private cepService: CepService
  ) {
    addIcons({
      cameraOutline,
      documentAttachOutline,
      locationOutline
    });

    this.formGroup = this.formBuilder.group({
      nome: ['', [
        Validators.required,
        Validators.minLength(3)
      ]],
      cep: ['', [
        Validators.required,
        Validators.pattern(/^\d{5}-?\d{3}$/)
      ]],
      complemento: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(200)
      ]],
      horaAbertura: [8, Validators.required],
      horaFechamento: [22, Validators.required],
      precoAluguel: [0, [
        Validators.required,
        Validators.min(0),
        Validators.max(999999.99)
      ]],
      esportes: [[], Validators.required]
    });

    this.formGroup.get('cep')?.valueChanges.subscribe(valor => {
      if (this.cepService.normalizarCep(valor) !== this.cepValidado) {
        this.limparLocalizacao();
      }
    });
  }

  // ===== CEP =====

  limparLocalizacao() {
    this.cepValidado = '';
    this.cidade = '';
    this.estado = '';
    this.bairro = '';
    this.logradouro = '';
    this.erroCep = '';
  }

  get cepConfirmado(): boolean {
    return !!this.cepValidado &&
      this.cepService.normalizarCep(this.formGroup.value.cep) ===
      this.cepValidado;
  }

  consultarCep() {

    if (this.consultandoCep) return;

    if (this.formGroup.get('cep')?.invalid) {
      this.erroCep = 'Informe um CEP válido de 8 dígitos.';
      return;
    }

    const cep = this.cepService.normalizarCep(
      this.formGroup.value.cep
    );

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
        this.bairro = resposta.bairro || '';
        this.logradouro = resposta.logradouro || '';

        this.formGroup.patchValue({
          cep: resposta.cep,
          complemento: this.logradouro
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

  get enderecoCompleto(): string {

    if (!this.cepConfirmado) return '';

    return this.cepService.montarEndereco(
      this.formGroup.value.complemento,
      this.bairro,
      this.cidade,
      this.estado
    );
  }

  // ===== Fotos públicas =====

  selecionarFoto() {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    const vagasRestantes = 20 - this.fotos.length;
    const arquivos = Array.from(files).slice(0, vagasRestantes);

    arquivos.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => this.fotos.push(reader.result as string);
      reader.readAsDataURL(file);
    });

    event.target.value = '';
  }

  removerFoto(index: number) {
    this.fotos.splice(index, 1);
  }

  // ===== Documentos =====

  selecionarDocumento() {
    this.docInput.nativeElement.click();
  }

  onDocSelected(event: any) {
    const files: FileList = event.target.files;
    const vagasRestantes = 5 - this.documentos.length;
    const arquivos = Array.from(files).slice(0, vagasRestantes);

    arquivos.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => this.documentos.push(reader.result as string);
      reader.readAsDataURL(file);
    });

    event.target.value = '';
  }

  removerDocumento(index: number) {
    this.documentos.splice(index, 1);
  }

  // ===== Criar =====

  criar() {

    if (!this.formGroup.valid || !this.cepConfirmado) return;

    if (this.enderecoCompleto.length > 400) {
      this.exibirMensagem('Endereço muito longo.');
      return;
    }

    if (this.fotos.length === 0) {
      this.exibirMensagem('Adicione pelo menos uma foto da quadra.');
      return;
    }

    if (this.documentos.length === 0) {
      this.exibirMensagem('Adicione pelo menos um documento.');
      return;
    }

    const usuario = this.usuarioService.obterSessao();

    const quadra = new QuadraModel();

    quadra.nome = this.formGroup.value.nome;

    quadra.cep = this.formGroup.value.cep;
    quadra.cidade = this.cidade;
    quadra.estado = this.estado;
    quadra.bairro = this.bairro;
    quadra.complemento = this.formGroup.value.complemento.trim();
    quadra.endereco = this.enderecoCompleto;

    quadra.horaAbertura = this.formGroup.value.horaAbertura;
    quadra.horaFechamento = this.formGroup.value.horaFechamento;
    quadra.precoAluguel = Number(this.formGroup.value.precoAluguel);
    quadra.esportes = this.formGroup.value.esportes;
    quadra.tipoAcesso = 'PUBLICO';
    quadra.situacao = 'PENDENTE';
    quadra.proprietarioId = usuario.idUsuario;

    this.quadraService.criar(quadra).subscribe({
      next: (quadraCriada) => {

        const uploads: Observable<FotoQuadraModel>[] = [];

        this.fotos.forEach(base64 => {
          const foto = new FotoQuadraModel();
          foto.quadraId = quadraCriada.idQuadra;
          foto.imagemBase64 = base64;
          foto.tipo = 'FOTO';
          uploads.push(this.fotoQuadraService.salvar(foto));
        });

        this.documentos.forEach(base64 => {
          const doc = new FotoQuadraModel();
          doc.quadraId = quadraCriada.idQuadra;
          doc.imagemBase64 = base64;
          doc.tipo = 'DOCUMENTO';
          uploads.push(this.fotoQuadraService.salvar(doc));
        });

        forkJoin(uploads).subscribe({
          next: () => {
            this.exibirMensagem('Quadra criada com sucesso!');
            this.navController.navigateBack('/app/minhas-quadras');
          },
          error: () => this.exibirMensagem(
            'Erro ao enviar fotos/documentos.'
          )
        });
      },
      error: () => this.exibirMensagem('Erro ao criar quadra.')
    });
  }

  voltar() {
    this.navController.navigateBack('/app/minhas-quadras');
  }

  async exibirMensagem(texto: string) {
    const toast = await this.toastController.create({
      message: texto,
      duration: 2000
    });
    toast.present();
  }
}