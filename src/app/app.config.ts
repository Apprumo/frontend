import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';

import { rotas } from './app.routes';
import { interceptorJwt } from './nucleo/interceptor-jwt';
import { interceptorInvalidarPainel } from './nucleo/interceptor-invalidar-painel';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideAnimationsAsync(),
    provideSpartanHlm(),
    provideRouter(rotas),
    provideHttpClient(withInterceptors([interceptorJwt, interceptorInvalidarPainel])),
  ],
};
