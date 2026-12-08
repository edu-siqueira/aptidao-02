import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationService } from 'primeng/api';
import { Pet } from 'src/app/models/pet';
import { Reserva } from 'src/app/models/reserva';
import { PetService } from 'src/app/services/pet.service';
import { ReservaService } from 'src/app/services/reserva.service';

@Component({
  selector: 'app-pets',
  templateUrl: './pets.component.html'
})
export class PetsComponent implements OnInit {
  public listaPets: Pet[] = [];
  public petEmEdicao: Pet | null = null;
  private listaReservas: Reserva[] = [];

  constructor(
    private petService: PetService,
    private reservaService: ReservaService,
    private toastr: ToastrService,
    private confirmationService: ConfirmationService
  ) { }

  ngOnInit(): void {
    this.listarPets();
    this.listarReservas();
  }

  public descreverEspecie(pet: Pet): string {
    return pet.especie === 'CAO' ? `Cão porte ${pet.porte}` : 'Gato';
  }

  public editarPet(pet: Pet): void {
    this.petEmEdicao = pet;
  }

  public aoSalvarPet(): void {
    this.petEmEdicao = null;
    this.listarPets();
  }

  public cancelarEdicao(): void {
    this.petEmEdicao = null;
  }

  public excluirPet(event: Event, pet: Pet): void {
    if (this.possuiReservaAgendada(pet)) {
      this.toastr.error(`O pet ${pet.nome} possui reserva agendada e não pode ser excluído.`, 'Erro');
      return;
    }

    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: `Excluir ${pet.nome}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim, excluir',
      rejectLabel: 'Não',
      accept: () => this.confirmarExclusao(pet)
    });
  }

  private confirmarExclusao(pet: Pet): void {
    this.petService.excluir(pet.id).subscribe({
      next: () => {
        this.toastr.success('Pet excluído.', 'Sucesso');
        if (this.petEmEdicao?.id === pet.id) {
          this.petEmEdicao = null;
        }
        this.listarPets();
      },
      error: () => this.toastr.error('Não foi possível excluir o pet.', 'Erro')
    });
  }

  private listarPets(): void {
    this.petService.listar().subscribe({
      next: (pets) => this.listaPets = pets.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
      error: () => this.toastr.error('Não foi possível listar os pets.', 'Erro')
    });
  }

  private listarReservas(): void {
    this.reservaService.listar().subscribe({
      next: (reservas) => this.listaReservas = reservas,
      error: () => this.toastr.error('Não foi possível listar as reservas.', 'Erro')
    });
  }

  private possuiReservaAgendada(pet: Pet): boolean {
    return this.listaReservas.some((reserva) => reserva.idPet === pet.id && reserva.status === 'AGENDADA');
  }
}
