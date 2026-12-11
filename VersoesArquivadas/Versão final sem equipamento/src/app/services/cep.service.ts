import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, timeout } from 'rxjs/operators';

export interface CepResposta {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean | string;
}

@Injectable({
  providedIn: 'root'
})
export class CepService {

  constructor(private http: HttpClient) {}

  normalizarCep(cep: string): string {
    return (cep || '').replace(/\D/g, '');
  }

  consultar(cep: string): Observable<CepResposta> {

    const cepLimpo = this.normalizarCep(cep);

    if (cepLimpo.length !== 8) {
      return throwError(() => new Error('CEP inválido.'));
    }

    return this.http.get<CepResposta>(
      `https://viacep.com.br/ws/${cepLimpo}/json/`
    ).pipe(
      timeout(10000),
      map(resposta => {
        if (
          resposta.erro === true ||
          resposta.erro === 'true' ||
          !resposta.localidade ||
          !resposta.uf
        ) {
          throw new Error('CEP não encontrado.');
        }

        return resposta;
      })
    );
  }

  montarEndereco(
    complemento: string,
    bairro: string,
    cidade: string,
    estado: string
  ): string {

    return [
      complemento?.trim(),
      bairro?.trim(),
      `${cidade} - ${estado}`
    ].filter(Boolean).join(', ');
  }
}