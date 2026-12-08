import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { converterParaTexto, dataAtual } from './datas';

export function dataNaoFuturaValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const data: Date | null = control.value;

    if (!data) return null;

    return converterParaTexto(data) > dataAtual() ? { dataFutura: true } : null;
  };
}
