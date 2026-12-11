export class EquipamentoModel {

  idEquipamento: string = '';
  nome: string = '';
  incluso: boolean = true;
  precoAluguel: number = 0;

}

export class EquipamentoSolicitacaoModel {

  equipamentoId: string = '';
  nomeEquipamento: string = '';
  incluso: boolean = true;
  precoContratado: number = 0;

}