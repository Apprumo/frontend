import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { ambiente } from '../../nucleo/ambiente';
import { MapeamentoPlanilha, PreviaPlanilha } from './importacoes.service';
import { PaginaImportar } from './pagina-importar';

const API = ambiente.apiUrl;

const SUGESTAO: MapeamentoPlanilha = {
  aba_exemplo: 'Jan',
  ignorar_abas: [],
  ano: null,
  blocos: [
    {
      linha_cabecalho: 3,
      coluna_descricao: 'B',
      tipo: 'saida',
      coluna_valor: 'C',
      coluna_entrada: null,
      coluna_saida: null,
      coluna_tipo: null,
      data: 'coluna',
      coluna_data: 'A',
      mes_fixo: null,
      coluna_categoria: null,
      coluna_forma: null,
      coluna_parcela: null,
      parar_em: 'total',
      marcar: true,
      so_abas_parecidas: true,
    },
  ],
};

function previa(campos: Partial<PreviaPlanilha> = {}): PreviaPlanilha {
  return {
    mensagem: 'ok',
    abas: [
      {
        nome: 'Jan',
        mes: 1,
        total_linhas: 4,
        linhas: [['Minhas contas'], [], ['Quando', 'O quê', 'Entrou', 'Saiu'], ['03/01/2024', 'Salário', '4000', '']],
      },
    ],
    ano: null,
    sugestao: SUGESTAO,
    modelo: null,
    automatico: { quantidade: 0, marcadas: 0 },
    usando: 'automatico',
    mapeamento: null,
    resultado: { quantidade: 0, marcadas: 0, exemplos: [] },
    ...campos,
  };
}

describe('PaginaImportar — planilha', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaImportar],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'importar', component: PaginaImportar }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  async function criar() {
    const harness = await RouterTestingHarness.create();
    const pagina = await harness.navigateByUrl('/importar', PaginaImportar);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API}/contas-bancarias/`).flush({ mensagem: 'ok', contas: [] });
    http.expectOne(`${API}/cartoes/`).flush({ mensagem: 'ok', cartoes: [] });
    http.expectOne(`${API}/importacoes/`).flush({ mensagem: 'ok', importacoes: [] });
    http
      .expectOne(`${API}/importacoes/modelos/`)
      .flush({ mensagem: 'ok', modelos: [{ id: 'm1', nome: 'Da casa', mapeamento: SUGESTAO, criado_em: '', atualizado_em: null }] });
    await harness.fixture.whenStable();
    return { fixture: harness.fixture, pagina, http };
  }

  function botao(fixture: { nativeElement: HTMLElement }, texto: string): HTMLButtonElement {
    return [...fixture.nativeElement.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(texto),
    ) as HTMLButtonElement;
  }

  async function escolherPlanilha() {
    const tela = await criar();
    botao(tela.fixture, 'Planilha (Excel)').click();
    const arquivo = new File(['x'], 'contas.xlsx');
    const lista = { length: 1, 0: arquivo, item: () => arquivo } as unknown as FileList;
    (tela.pagina as unknown as { escolherArquivo(l: FileList): void }).escolherArquivo(lista);
    return tela;
  }

  it('mostra os modelos salvos', async () => {
    const { fixture } = await criar();
    expect(fixture.nativeElement.textContent).toContain('Da casa');
  });

  it('planilha não reconhecida abre o ajuste e manda o mapeamento em "Ver resultado"', async () => {
    const { fixture, http } = await escolherPlanilha();
    http.expectOne(`${API}/importacoes/previa-planilha/`).flush(previa());
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Não reconhecemos');
    expect(texto).toContain('Bloco 1');
    expect(texto).toContain('B · O quê');

    botao(fixture, 'Ver resultado').click();
    const pedido = http.expectOne(`${API}/importacoes/previa-planilha/`);
    const corpo = pedido.request.body as FormData;
    expect(JSON.parse(corpo.get('mapeamento') as string).blocos[0].coluna_valor).toBe('C');
    pedido.flush(
      previa({
        usando: 'ajuste',
        mapeamento: SUGESTAO,
        resultado: {
          quantidade: 1,
          marcadas: 1,
          exemplos: [{ aba: 'Jan', data: '2024-01-03', descricao: 'Salário', valor: '4000.00', entrada: false, marcar: true }],
        },
      }),
    );
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Com o seu ajuste');
    expect(fixture.nativeElement.textContent).toContain('03/01/2024');
  });

  it('envia o ajuste e salva como modelo', async () => {
    const { fixture, http } = await escolherPlanilha();
    http.expectOne(`${API}/importacoes/previa-planilha/`).flush(previa());
    await fixture.whenStable();
    const salvar = [...fixture.nativeElement.querySelectorAll('input[type=checkbox]')].find((c) =>
      (c as HTMLInputElement).parentElement?.textContent?.includes('Salvar como modelo'),
    ) as HTMLInputElement;
    salvar.checked = true;
    salvar.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    const nome = fixture.nativeElement.querySelector('input[aria-label="Nome do modelo"]') as HTMLInputElement;
    nome.value = 'Minhas contas';
    nome.dispatchEvent(new Event('input'));
    botao(fixture, 'Ler planilha e revisar').click();
    const pedido = http.expectOne(`${API}/importacoes/`);
    const corpo = pedido.request.body as FormData;
    expect(corpo.get('tipo')).toBe('planilha');
    expect(corpo.get('salvar_modelo')).toBe('true');
    expect(corpo.get('nome_modelo')).toBe('Minhas contas');
    expect(JSON.parse(corpo.get('mapeamento') as string).aba_exemplo).toBe('Jan');
  });
});
