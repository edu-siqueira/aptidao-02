import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { dataAtual } from './datas';

export function dataNaoFuturaValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const data: string | null = control.value;

    if (!data) return null;

    return data > dataAtual() ? { dataFutura: true } : null;
  };
}
