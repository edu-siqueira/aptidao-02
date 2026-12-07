import { Injectable } from '@angular/core';
import { Reserva } from '../models/reserva';
import { ArmazenamentoLocalService } from './armazenamento-local.service';

@Injectable({
  providedIn: 'root',
})
export class ReservaService extends ArmazenamentoLocalService<Reserva> {

  constructor() {
    super('petstay.reservas');
  }
}
