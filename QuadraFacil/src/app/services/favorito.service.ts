import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, finalize, tap, defer } from 'rxjs';
import { ToastController } from '@ionic/angular/standalone';
import { UsuarioService } from './usuario.service';

@Injectable({ providedIn: 'root' })
export class FavoritoService {
  private readonly API_URL = 'https://apiquadrafacil.onrender.com/api/v1/favoritos';
  private favoritos = signal<string[]>([]);
  private usuarioCarregado = '';
  private carregamentos = signal(0);
  private pendentes = signal<string[]>([]);
  private revisao = 0;
  private carregado = signal(false);

  constructor(private http: HttpClient, private usuarioService: UsuarioService,
    private toastController: ToastController) {}

  private get usuarioId(): string {
    return this.usuarioService.obterSessao().idUsuario;
  }

  listar(): string[] {
    return this.usuarioCarregado === this.usuarioId ? this.favoritos() : [];
  }

  carregar(): Observable<string[]> {
    return defer(() => {
      const usuarioId = this.usuarioId;
      if (!usuarioId) return of([]);
      if (this.usuarioCarregado !== usuarioId) {
        this.usuarioCarregado = usuarioId;
        this.favoritos.set([]);
        this.carregado.set(false);
      }
      const revisao = ++this.revisao;
      this.carregamentos.update(n => n + 1);
      return this.http.get<string[]>(this.API_URL + '/' + usuarioId).pipe(
        tap(ids => {
          if (this.usuarioId === usuarioId && revisao === this.revisao) {
            this.favoritos.set(ids);
            this.carregado.set(true);
          }
        }),
        finalize(() => this.carregamentos.update(n => n - 1))
      );
    });
  }

  ehFavorita(quadraId: string): boolean {
    return this.listar().includes(quadraId);
  }

  ocupado(quadraId: string): boolean {
    return !this.carregado() || this.usuarioCarregado !== this.usuarioId ||
      this.carregamentos() > 0 ||
      this.pendentes().includes(this.usuarioId + ':' + quadraId);
  }

  alternar(quadraId: string) {
    const usuarioId = this.usuarioId;
    if (!usuarioId || !quadraId || this.ocupado(quadraId)) return;
    const favorita = this.ehFavorita(quadraId);
    const chave = usuarioId + ':' + quadraId;
    const url = this.API_URL + '/' + usuarioId + '/' + quadraId;
    this.pendentes.update(lista => [...lista, chave]);
    const requisicao = favorita ? this.http.delete<void>(url) : this.http.put<void>(url, {});
    requisicao.pipe(finalize(() => {
      this.pendentes.update(lista => lista.filter(item => item !== chave));
    })).subscribe({
      next: () => {
        if (this.usuarioId !== usuarioId) return;
        this.revisao++;
        this.favoritos.update(ids => favorita
          ? ids.filter(id => id !== quadraId)
          : [...new Set([...ids, quadraId])]);
      },
      error: () => this.exibirMensagem('Erro ao atualizar favoritos.')
    });
  }

  async exibirMensagem(texto: string) {
    const toast = await this.toastController.create({ message: texto, duration: 2000 });
    toast.present();
  }
}
