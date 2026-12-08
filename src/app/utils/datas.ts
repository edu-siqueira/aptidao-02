import { formatDate } from '@angular/common';

export function dataAtual(): string {
  return converterParaTexto(new Date());
}

export function converterData(data: string): Date {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

export function converterParaTexto(data: Date): string {
  return formatDate(data, 'yyyy-MM-dd', 'pt-BR');
}
