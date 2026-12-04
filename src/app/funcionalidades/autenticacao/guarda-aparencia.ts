import { CanDeactivateFn } from '@angular/router';

import { PaginaAparencia } from './pagina-aparencia';

/** Sair da aparência com prévia não salva pergunta antes (regras_negocio §14.4). */
export const guardaAparenciaSalva: CanDeactivateFn<PaginaAparencia> = (pagina) => pagina.podeSair();
