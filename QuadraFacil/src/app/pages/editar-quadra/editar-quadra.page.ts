import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import {
  IonContent, IonInput, IonButton, IonIcon,
  IonSelect, IonSelectOption, ToastController
} from '@ionic/angular/standalone';
import { NavController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { addIcons } from 'ionicons';
import { cameraOutline, documentAttachOutline, locationOutline } from 'ionicons/icons';
import { forkJoin, Observable, of } from 'rxjs';

import { EquipamentoModel } from 'src/app/model/equipamento.model';
import { CepService } from 'src/app/services/cep.service';
import { QuadraModel } from 'src/app/model/quadra.model';
import { QuadraService } from 'src/app/services/quadra.service';
import { FotoQuadraModel } from 'src/app/model/foto-quadra.model';
import { FotoQuadraService } from 'src/app/services/foto-quadra.service';

@Component({
  selector: 'app-editar-quadra',
  templateUrl: './editar-quadra.page.html',
  styleUrls: ['./editar-quadra.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonInput, IonButton, IonIcon,
    IonSelect, IonSelectOption, CommonModule, ReactiveFormsModule, FormsModule
  ]
})
export class EditarQuadraPage {

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('docInput') docInput!: ElementRef<HTMLInputElement>;

  quadra: QuadraModel = new QuadraModel();
  formGroup: FormGroup;

  // Fotos que já existem no banco
  fotos: FotoQuadraModel[] = [];
  documentos: FotoQuadraModel[] = [];

  // Fotos novas (base64) que ainda não foram salvas
  fotosNovas: string[] = [];
  documentosNovos: string[] = [];

  consultandoCep = false;
  cepValidado = '';
  cidade = '';
  estado = '';
  bairro = '';
  logradouro = '';
  erroCep = '';
  esportesDisponiveis: string[] = ['Futebol', 'Futsal', 'Vôlei', 'Basquete', 'Handebol',
    'Tênis', 'Beach Tennis', 'Peteca', 'Futevôlei', 'Outros'];

  equipamentos: EquipamentoModel[] = [];
  novoEquipamento = new EquipamentoModel();
  equipamentoEditando = -1;

  enderecoAntigo = '';

  horasDisponiveis: number[] = Array.from({ length: 24 }, (_, i) => i);

  constructor(
    private formBuilder: FormBuilder,
    private toastController: ToastController,
    private navController: NavController,
    private route: ActivatedRoute,
    private quadraService: QuadraService,
    private fotoQuadraService: FotoQuadraService,
    private cepService: CepService
  ) {
    addIcons({ cameraOutline, documentAttachOutline, locationOutline });

    this.formGroup = this.formBuilder.group({
      nome: ['', Validators.compose([Validators.required, Validators.minLength(3)])],
      cep: ['', [Validators.required, Validators.pattern(/^\d{5}-?\d{3}$/)]],
      complemento: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
      esportes: [[], Validators.required],
      precoAluguel: [0, [Validators.required, Validators.min(0.01), Validators.max(999999.99)]],
      horaAbertura: [8, Validators.required],
      horaFechamento: [22, Validators.required]
    });
    this.formGroup.get('cep')?.valueChanges.subscribe(valor => {
      if (this.cepService.normalizarCep(valor) !== this.cepValidado) this.limparLocalizacao();
    });
  }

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
      this.cepService.normalizarCep(this.formGroup.value.cep) === this.cepValidado;
  }

  consultarCep() {
    if (this.consultandoCep) return;
    if (this.formGroup.get('cep')?.invalid) {
      this.erroCep = 'Informe um CEP válido de 8 dígitos.';
      return;
    }
    const cep = this.cepService.normalizarCep(this.formGroup.value.cep);
    const mesmoCep = cep === this.cepValidado;
    const complementoAnterior = this.formGroup.value.complemento;
    this.limparLocalizacao();
    this.consultandoCep = true;
    this.cepService.consultar(cep).subscribe({
      next: resposta => {
        this.consultandoCep = false;
        if (this.cepService.normalizarCep(this.formGroup.value.cep) !== cep) return;
        this.cepValidado = cep;
        this.cidade = resposta.localidade;
        this.estado = resposta.uf;
        this.bairro = resposta.bairro || '';
        this.logradouro = resposta.logradouro || '';
        this.formGroup.patchValue({
          cep: resposta.cep,
          complemento: mesmoCep ? complementoAnterior : this.logradouro
        });
      },
      error: () => {
        this.consultandoCep = false;
        if (this.cepService.normalizarCep(this.formGroup.value.cep) === cep) {
          this.erroCep = 'CEP não encontrado ou serviço indisponível.';
        }
      }
    });
  }

  get enderecoCompleto(): string {
    if (!this.cepConfirmado) return '';
    return this.cepService.montarEndereco(
      this.formGroup.value.complemento, this.bairro, this.cidade, this.estado
    );
  }

  get equipamentoValido(): boolean {
    const nome = (this.novoEquipamento.nome || '').trim();
    const preco = Number(this.novoEquipamento.precoAluguel);
    return nome.length > 0 && nome.length <= 100 &&
      (this.novoEquipamento.incluso ||
        (Number.isFinite(preco) && preco > 0 && preco <= 999999.99 &&
          Math.abs(preco * 100 - Math.round(preco * 100)) < 0.00001));
  }

  adicionarEquipamento() {
    if (!this.equipamentoValido) return;
    const equipamento = new EquipamentoModel();
    equipamento.idEquipamento = this.novoEquipamento.idEquipamento;
    equipamento.nome = this.novoEquipamento.nome.trim();
    equipamento.incluso = this.novoEquipamento.incluso;
    equipamento.precoAluguel = equipamento.incluso ? 0 : Number(this.novoEquipamento.precoAluguel);
    if (this.equipamentoEditando === -1) {
      this.equipamentos.push(equipamento);
    } else {
      this.equipamentos[this.equipamentoEditando] = equipamento;
    }
    this.limparEquipamento();
  }

  editarEquipamento(index: number) {
    this.novoEquipamento = { ...this.equipamentos[index] };
    this.equipamentoEditando = index;
  }

  limparEquipamento() {
    this.novoEquipamento = new EquipamentoModel();
    this.equipamentoEditando = -1;
  }

  removerEquipamento(index: number) {
    this.equipamentos.splice(index, 1);
    this.limparEquipamento();
  }



  ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.limparLocalizacao();
    this.enderecoAntigo = '';
    this.fotosNovas = [];
    this.documentosNovos = [];
    this.equipamentos = [];
    this.limparEquipamento();
    this.quadraService.buscarPorId(id).subscribe({
      next: (quadra) => {
        this.quadra = quadra;
        this.equipamentos = (quadra.equipamentos || []).map(e => ({ ...e }));
        if (quadra.cep && quadra.cidade && quadra.estado &&
            this.cepService.normalizarCep(quadra.cep).length === 8) {
          this.cepValidado = this.cepService.normalizarCep(quadra.cep);
          this.cidade = quadra.cidade;
          this.estado = quadra.estado;
          this.bairro = quadra.bairro || '';
        } else {
          this.enderecoAntigo = quadra.endereco || '';
        }
        this.formGroup.patchValue({
          nome: quadra.nome,
          cep: quadra.cep || '',
          complemento: quadra.complemento || '',
          esportes: quadra.esportes || [],
          precoAluguel: quadra.precoAluguel ?? 0,
          horaAbertura: quadra.horaAbertura ?? 8,
          horaFechamento: quadra.horaFechamento ?? 22
        });
      }
    });

    this.carregarFotos(id);
    this.carregarDocumentos(id);
  }

  carregarFotos(quadraId: string) {
    this.fotoQuadraService.listarPorQuadra(quadraId, 'FOTO').subscribe({
      next: (fotos) => this.fotos = fotos
    });
  }

  carregarDocumentos(quadraId: string) {
    this.fotoQuadraService.listarPorQuadra(quadraId, 'DOCUMENTO').subscribe({
      next: (docs) => this.documentos = docs
    });
  }

  // ===== Fotos existentes =====

  removerFotoExistente(index: number) {
    const foto = this.fotos[index];
    if (!foto) return;

    this.fotoQuadraService.excluir(foto.idFoto).subscribe({
      next: () => this.fotos.splice(index, 1),
      error: () => this.exibirMensagem('Erro ao remover foto.')
    });
  }

  // ===== Documentos existentes =====

  removerDocumentoExistente(index: number) {
    const doc = this.documentos[index];
    if (!doc) return;

    this.fotoQuadraService.excluir(doc.idFoto).subscribe({
      next: () => this.documentos.splice(index, 1),
      error: () => this.exibirMensagem('Erro ao remover documento.')
    });
  }

  // ===== Fotos novas =====

  selecionarFoto() {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    const totalAtual = this.fotos.length + this.fotosNovas.length;
    const vagasRestantes = 20 - totalAtual;
    const arquivos = Array.from(files).slice(0, vagasRestantes);

    arquivos.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => this.fotosNovas.push(reader.result as string);
      reader.readAsDataURL(file);
    });

    event.target.value = '';
  }

  removerFotoNova(index: number) {
    this.fotosNovas.splice(index, 1);
  }

  // ===== Documentos novos =====

  selecionarDocumento() {
    this.docInput.nativeElement.click();
  }

  onDocSelected(event: any) {
    const files: FileList = event.target.files;
    const totalAtual = this.documentos.length + this.documentosNovos.length;
    const vagasRestantes = 5 - totalAtual;
    const arquivos = Array.from(files).slice(0, vagasRestantes);

    arquivos.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => this.documentosNovos.push(reader.result as string);
      reader.readAsDataURL(file);
    });

    event.target.value = '';
  }

  removerDocumentoNovo(index: number) {
    this.documentosNovos.splice(index, 1);
  }

  // ===== Salvar =====

  salvar() {
    if (!this.quadra.idQuadra || !this.formGroup.valid || !this.cepConfirmado || this.equipamentoEditando !== -1) return;
    if (this.enderecoCompleto.length > 400) {
      this.exibirMensagem('Endereço muito longo.');
      return;
    }

    const totalFotos = this.fotos.length + this.fotosNovas.length;
    const totalDocs = this.documentos.length + this.documentosNovos.length;

    if (totalFotos === 0) {
      this.exibirMensagem('A quadra precisa ter pelo menos uma foto.');
      return;
    }
    if (totalDocs === 0) {
      this.exibirMensagem('A quadra precisa ter pelo menos um documento.');
      return;
    }

    // 1. Atualiza os dados da quadra
    this.quadra.nome = this.formGroup.value.nome;
    this.quadra.cep = this.formGroup.value.cep;
    this.quadra.cidade = this.cidade;
    this.quadra.estado = this.estado;
    this.quadra.bairro = this.bairro;
    this.quadra.complemento = this.formGroup.value.complemento.trim();
    this.quadra.endereco = this.enderecoCompleto;
    this.quadra.esportes = this.formGroup.value.esportes;
    this.quadra.precoAluguel = Number(this.formGroup.value.precoAluguel);
    this.quadra.equipamentos = this.equipamentos;
    this.quadra.horaAbertura = this.formGroup.value.horaAbertura;
    this.quadra.horaFechamento = this.formGroup.value.horaFechamento;

    this.quadraService.alterar(this.quadra).subscribe({
      next: () => {
        // 2. Sobe as novas fotos e documentos
        const uploads: Observable<FotoQuadraModel>[] = [];

        this.fotosNovas.forEach(base64 => {
          const foto = new FotoQuadraModel();
          foto.quadraId = this.quadra.idQuadra;
          foto.imagemBase64 = base64;
          foto.tipo = 'FOTO';
          uploads.push(this.fotoQuadraService.salvar(foto));
        });

        this.documentosNovos.forEach(base64 => {
          const doc = new FotoQuadraModel();
          doc.quadraId = this.quadra.idQuadra;
          doc.imagemBase64 = base64;
          doc.tipo = 'DOCUMENTO';
          uploads.push(this.fotoQuadraService.salvar(doc));
        });

        const upload$ = uploads.length > 0 ? forkJoin(uploads) : of([]);

        upload$.subscribe({
          next: () => {
            this.exibirMensagem('Quadra atualizada com sucesso!');
            this.navController.navigateBack(`/app/quadra/${this.quadra.idQuadra}`);
          },
          error: () => this.exibirMensagem('Erro ao enviar novas fotos/documentos.')
        });
      },
      error: () => this.exibirMensagem('Erro ao atualizar quadra.')
    });
  }

  voltar() {
    this.navController.navigateBack(`/app/quadra/${this.quadra.idQuadra}`);
  }

  async exibirMensagem(texto: string) {
    const toast = await this.toastController.create({ message: texto, duration: 2000 });
    toast.present();
  }
}
