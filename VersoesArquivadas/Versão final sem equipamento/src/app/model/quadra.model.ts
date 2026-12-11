export class QuadraModel {
  idQuadra: string;
  nome: string;
  endereco: string;
  cep: string;
  cidade: string;
  estado: string;
  bairro: string;
  complemento: string;
  horaAbertura: number;
  horaFechamento: number;
  precoAluguel: number;
  esportes: string[];
  tipoAcesso: 'PUBLICO' | 'PRIVADO';
  situacao: 'PENDENTE' | 'ATIVA' | 'INATIVA';
  proprietarioId: string;
  criadoEm: string;

  constructor() {
    this.idQuadra = '';
    this.nome = '';
    this.endereco = '';
    this.cep = '';
    this.cidade = '';
    this.estado = '';
    this.bairro = '';
    this.complemento = '';
    this.horaAbertura = 8;
    this.horaFechamento = 22;
    this.precoAluguel = 0;
    this.esportes = [];
    this.tipoAcesso = 'PUBLICO';
    this.situacao = 'ATIVA';
    this.proprietarioId = '';
    this.criadoEm = new Date().toISOString();
  }
}