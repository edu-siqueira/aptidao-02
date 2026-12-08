import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function saidaDepoisDaEntradaValidator(campoEntrada: string, campoSaida: string): ValidatorFn {
  return (form: AbstractControl): ValidationErrors | null => {
    const entrada: Date | null = form.get(campoEntrada)?.value;
    const saida: Date | null = form.get(campoSaida)?.value;

    if (!entrada || !saida) return null;

    return saida.getTime() > entrada.getTime() ? null : { saidaAntesDaEntrada: true };
  };
}
