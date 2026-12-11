import { EquipamentoModel } from './equipamento.model';

export class QuadraModel {
  idQuadra: string;
  nome: string;
  endereco: string;
  horaAbertura: number;
  horaFechamento: number;
  precoAluguel: number;
  tipoAcesso: 'PUBLICO' | 'PRIVADO';
  situacao: 'PENDENTE' | 'ATIVA' | 'INATIVA';
  proprietarioId: string;
  criadoEm: string;

  cep: string;
  cidade: string;
  estado: string;
  bairro: string;
  complemento: string;
  esportes: string[];
  equipamentos: EquipamentoModel[];

  constructor() {
    this.cep = '';
    this.cidade = '';
    this.estado = '';
    this.bairro = '';
    this.complemento = '';
    this.esportes = [];
    this.equipamentos = [];
    this.idQuadra = '';
    this.nome = '';
    this.endereco = '';
    this.horaAbertura = 8;
    this.horaFechamento = 22;
    this.precoAluguel = 0;
    this.tipoAcesso = 'PUBLICO';
    this.situacao = 'ATIVA';
    this.proprietarioId = '';
    this.criadoEm = new Date().toISOString();
  }
}
