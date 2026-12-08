import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function saidaDepoisDaEntradaValidator(campoEntrada: string, campoSaida: string): ValidatorFn {
  return (form: AbstractControl): ValidationErrors | null => {
    const entrada: string | null = form.get(campoEntrada)?.value;
    const saida: string | null = form.get(campoSaida)?.value;

    if (!entrada || !saida) return null;

    return saida > entrada ? null : { saidaAntesDaEntrada: true };
  };
}
