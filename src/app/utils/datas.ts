import { formatDate } from '@angular/common';

export function dataAtual(): string {
  return formatDate(new Date(), 'yyyy-MM-dd', 'pt-BR');
}
