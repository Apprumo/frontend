import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ambiente } from '../../nucleo/ambiente';
import { PaginaConta } from './pagina-conta';

describe('PaginaConta', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaConta],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  function montar(foto: string | null = null) {
    const fixture = TestBed.createComponent(PaginaConta);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne(`${ambiente.apiUrl}/auth/usuario/`)
      .flush({ id: 'u1', nome: 'Ana', email: 'ana@exemplo.com', foto, criado_em: '' });
    return { fixture, http };
  }

  it('carrega nome e e-mail e mostra as iniciais sem foto', async () => {
    const { fixture } = montar();
    await fixture.whenStable();
    expect(fixture.componentInstance.modelo()).toEqual({ nome: 'Ana', email: 'ana@exemplo.com' });
    expect(fixture.nativeElement.textContent).toContain('A');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
  });

  it('mostra a foto salva e o botão de remover quando já existe uma', async () => {
    const { fixture } = montar('https://cdn.exemplo.com/perfis/ana.png');
    await fixture.whenStable();
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.src).toBe('https://cdn.exemplo.com/perfis/ana.png');
    expect(fixture.nativeElement.textContent).toContain('Remover foto');
  });

  it('salva nome e e-mail alterados', async () => {
    const { fixture, http } = montar();
    await fixture.whenStable();

    fixture.componentInstance.modelo.set({ nome: 'Ana Paula', email: 'ana.paula@exemplo.com' });
    await fixture.whenStable();
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    const requisicao = http.expectOne(`${ambiente.apiUrl}/auth/usuario/`);
    expect(requisicao.request.method).toBe('PATCH');
    const corpo = requisicao.request.body as FormData;
    expect(corpo.get('nome')).toBe('Ana Paula');
    expect(corpo.get('email')).toBe('ana.paula@exemplo.com');
    expect(corpo.get('foto')).toBeNull();
    requisicao.flush({
      id: 'u1',
      nome: 'Ana Paula',
      email: 'ana.paula@exemplo.com',
      foto: null,
      criado_em: '',
    });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Dados da conta salvos.');
    http.verify();
  });

  it('pede para remover a foto quando a pessoa escolhe remover', async () => {
    const { fixture, http } = montar('https://cdn.exemplo.com/perfis/ana.png');
    await fixture.whenStable();

    const remover = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLButtonElement) =>
      b.textContent?.includes('Remover foto'),
    );
    remover!.click();
    await fixture.whenStable();
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    const corpo = http.expectOne(`${ambiente.apiUrl}/auth/usuario/`).request.body as FormData;
    expect(corpo.get('remover_foto')).toBe('true');
    expect(corpo.get('foto')).toBeNull();
    http.verify();
  });

  it('mostra o erro da api ao falhar', async () => {
    const { fixture, http } = montar();
    await fixture.whenStable();

    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    http
      .expectOne(`${ambiente.apiUrl}/auth/usuario/`)
      .flush(
        { mensagem: 'Dados inválidos.', erros: { email: ['Este e-mail já está em uso.'] } },
        { status: 400, statusText: 'Bad Request' },
      );
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Dados inválidos.');
    http.verify();
  });
});
