import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RoutesModule } from './routes.module';

// PrimeNG
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';

// Components
import { PetFormComponent } from './pets/pet-form/pet-form.component';
import { PetsComponent } from './pets/pets.component';
import { ReservasComponent } from './reservas/reservas.component';
import { ReservaFormComponent } from './reservas/reserva-form/reserva-form.component';

@NgModule({
  declarations: [
    PetsComponent,
    PetFormComponent,
    ReservasComponent,
    ReservaFormComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RoutesModule,
    ButtonModule,
    ConfirmPopupModule,
    DropdownModule,
    TableModule
  ],
  providers: [
    ConfirmationService
  ]
})
export class PagesModule { }
