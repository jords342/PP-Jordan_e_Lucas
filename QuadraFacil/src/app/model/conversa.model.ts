export class ConversaModel {
  idConversa: string;
  usuario1Id: string;
  usuario2Id: string;
  criadoEm: string;
  ocultaUsuario1: boolean;
  ocultaUsuario2: boolean;

  constructor() {
    this.idConversa = '';
    this.usuario1Id = '';
    this.usuario2Id = '';
    this.criadoEm = new Date().toISOString();
    this.ocultaUsuario1 = false;
    this.ocultaUsuario2 = false;
  }
}