export class UsuarioModel {
  idUsuario: string;
  nomeUsuario: string;
  email: string;
  senha: string;
  fotoPerfil: string;
  cep: string;
  cidade: string;
  estado: string;
  criadoEm: string;
  papel: 'USUARIO' | 'MODERADOR';

  constructor() {
    this.idUsuario = '';
    this.nomeUsuario = '';
    this.email = '';
    this.senha = '';
    this.fotoPerfil = '';
    this.cep = '';
    this.cidade = '';
    this.estado = '';
    this.criadoEm = new Date().toISOString();
    this.papel = 'USUARIO';
  }
}