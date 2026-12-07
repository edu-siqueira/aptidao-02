import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PetsComponent } from './pets/pets.component';
import { ReservasComponent } from './reservas/reservas.component';

const routes: Routes = [
  {
    path: 'reservas',
    component: ReservasComponent,
  },
  {
    path: 'pets',
    component: PetsComponent,
  },
  {
    path: '**',
    redirectTo: 'reservas',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RoutesModule { }
