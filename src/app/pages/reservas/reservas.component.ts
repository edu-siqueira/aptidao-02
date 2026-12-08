import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Pet } from 'src/app/models/pet';
import { Reserva } from 'src/app/models/reserva';
import { PetService } from 'src/app/services/pet.service';
import { ReservaService } from 'src/app/services/reserva.service';

@Component({
  selector: 'app-reservas',
  templateUrl: './reservas.component.html',
  styleUrl: './reservas.component.scss'
})
export class ReservasComponent implements OnInit {
  public listaPets: Pet[] = [];
  public listaReservas: Reserva[] = [];
  public reservaEmEdicao: Reserva | null = null;

  constructor(
    private petService: PetService,
    private reservaService: ReservaService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.listarPets();
    this.listarReservas();
  }

  public editarReserva(reserva: Reserva): void {
    this.reservaEmEdicao = reserva;
  }

  public aoSalvarReserva(): void {
    this.reservaEmEdicao = null;
    this.listarReservas();
  }

  public cancelarEdicao(): void {
    this.reservaEmEdicao = null;
  }

  private listarPets(): void {
    this.petService.listar().subscribe({
      next: (pets) => this.listaPets = pets.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
      error: () => this.toastr.error('Não foi possível listar os pets.')
    });
  }

  private listarReservas(): void {
    this.reservaService.listar().subscribe({
      next: (reservas) => this.listaReservas = reservas,
      error: () => this.toastr.error('Não foi possível listar as reservas.')
    });
  }
}
