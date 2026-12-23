import { HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { Observable, shareReplay, tap } from 'rxjs';

/**
 * Cache central de leitura (GET) + invalidação em qualquer escrita.
 *
 * Antes disso, só o Início tinha esse comportamento (painel.service.ts e
 * preferencias.service.ts guardavam sua própria última resposta, e um
 * interceptor à parte limpava só essas duas). Por ser um cache isolado,
 * nenhuma tela nova ganhava o comportamento sozinha — cada serviço teria que
 * reimplementar o mesmo Map, o mesmo "ultimoCache()" e lembrar de invalidar
 * no lugar certo. Era estrutural, não um bug de uma tela só, então a correção
 * mora aqui: um único interceptor por onde passa toda requisição HTTP da
 * aplicação, sem precisar de nenhum código extra em cada serviço ou tela.
 *
 * Regras:
 * - GET com resposta em cache: devolve o cache na hora, sem chamar a API de
 *   novo. Não existe "atualiza por trás": enquanto nada invalidou, os dados
 *   são tratados como ainda válidos (é o que `interceptorInvalidarPainel`
 *   fazia para o Início, generalizado para toda tela).
 * - GET em andamento (outra tela, ou a mesma, já pediu a mesma URL e a
 *   resposta ainda não chegou): quem pedir de novo recebe a mesma resposta,
 *   em vez de disparar outra requisição idêntica em paralelo.
 * - GET que falhou: nada fica em cache como se tivesse dado certo, e a
 *   entrada correspondente é descartada — a próxima tentativa (nova
 *   navegação, "tentar de novo", ou o próprio interceptorJwt repetindo a
 *   requisição depois de renovar o token) chama a API de novo com o request
 *   que receber então, em vez de reusar o request antigo (ex.: com o token
 *   vencido) que causou a falha.
 * - Qualquer requisição que não seja GET (criar/editar/pagar/confirmar
 *   despesa, parcela, importação, cartão, objetivo…): ao ter sucesso, limpa
 *   TODO o cache de leitura. É intencionalmente amplo — não dá pra saber, de
 *   forma genérica, quais telas um `PATCH` em outra tela afeta — mas garante
 *   que nenhuma tela mostre um número que já ficou velho, sem exigir que
 *   cada feature nova liste manualmente do que ela depende.
 */

const respostas = new Map<string, Observable<HttpEvent<unknown>>>();

/** Limpa tudo (ex.: logout em computador compartilhado — nada pode vazar pra quem entrar a seguir). */
export function limparCacheLeitura(): void {
  respostas.clear();
}

export const interceptorCacheLeitura: HttpInterceptorFn = (req, next) => {
  if (req.method !== 'GET') {
    return next(req).pipe(tap({ next: () => limparCacheLeitura() }));
  }

  const chave = req.urlWithParams;
  const emCache = respostas.get(chave);
  if (emCache) {
    return emCache;
  }

  const resposta = next(req).pipe(
    // Falhou: tira do Map (não só reseta o `shareReplay` por dentro) — assim
    // a PRÓXIMA chamada a este interceptor, seja ela uma nova navegação ou o
    // interceptorJwt repetindo a requisição com um token renovado, cria uma
    // entrada nova a partir do request que ela realmente recebeu, em vez de
    // cair numa entrada antiga ainda presa ao request (e ao token) de antes.
    tap({ error: () => respostas.delete(chave) }),
    // bufferSize 1: só a resposta final interessa (sem reportProgress nas
    // chamadas da aplicação, não há eventos intermediários a guardar).
    // refCount false: o valor fica disponível mesmo sem ninguém "escutando"
    // no momento (ex.: usuário saiu da tela antes da resposta chegar). Um
    // sucesso fica valendo e sendo reaproveitado até alguém invalidar.
    shareReplay({ bufferSize: 1, refCount: false }),
  );
  respostas.set(chave, resposta);
  return resposta;
};
