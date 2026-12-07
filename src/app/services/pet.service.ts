import { Injectable } from '@angular/core';
import { Pet } from '../models/pet';
import { ArmazenamentoLocalService } from './armazenamento-local.service';

@Injectable({
  providedIn: 'root',
})
export class PetService extends ArmazenamentoLocalService<Pet> {

  constructor() {
    super('petstay.pets');
  }
}
