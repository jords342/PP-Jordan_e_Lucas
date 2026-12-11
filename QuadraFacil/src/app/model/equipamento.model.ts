export class EquipamentoModel {
  idEquipamento: string;
  nome: string;
  incluso: boolean;
  precoAluguel: number;

  constructor() {
    this.idEquipamento = '';
    this.nome = '';
    this.incluso = true;
    this.precoAluguel = 0;
  }
}

export class EquipamentoSolicitacaoModel {
  equipamentoId: string;
  nomeEquipamento: string;
  incluso: boolean;
  precoContratado: number;

  constructor() {
    this.equipamentoId = '';
    this.nomeEquipamento = '';
    this.incluso = true;
    this.precoContratado = 0;
  }
}
