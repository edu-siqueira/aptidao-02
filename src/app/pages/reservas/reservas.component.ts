import { formatCurrency } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationService } from 'primeng/api';
import { Pet } from 'src/app/models/pet';
import { Reserva, StatusReserva } from 'src/app/models/reserva';
import { PetService } from 'src/app/services/pet.service';
import { ReservaService } from 'src/app/services/reserva.service';
import { converterData } from 'src/app/utils/datas';

type FiltroStatus = StatusReserva | 'TODAS';

const HORA_ENTRADA = 12;
const HORAS_SEM_MULTA = 48;
const MILISSEGUNDOS_POR_HORA = 60 * 60 * 1000;

@Component({
  selector: 'app-reservas',
  templateUrl: './reservas.component.html',
  styleUrl: './reservas.component.scss'
})
export class ReservasComponent implements OnInit {
  public listaPets: Pet[] = [];
  public listaReservas: Reserva[] = [];
  public reservasExibidas: Reserva[] = [];
  public reservaEmEdicao: Reserva | null = null;

  public filtroStatus = new FormControl<FiltroStatus>('TODAS', { nonNullable: true });
  public opcoesFiltro: { label: string; value: FiltroStatus }[] = [
    { label: 'Todas', value: 'TODAS' },
    { label: 'Agendadas', value: 'AGENDADA' },
    { label: 'Canceladas', value: 'CANCELADA' }
  ];

  constructor(
    private petService: PetService,
    private reservaService: ReservaService,
    private toastr: ToastrService,
    private confirmationService: ConfirmationService
  ) { }

  ngOnInit(): void {
    this.listarPets();
    this.listarReservas();
    this.filtroStatus.valueChanges.subscribe(() => this.aplicarFiltro());
  }

  public estaAgendada(reserva: Reserva): boolean {
    return reserva.status === 'AGENDADA';
  }

  public nomePet(reserva: Reserva): string {
    return this.buscarPet(reserva.idPet)?.nome ?? 'Pet excluído';
  }

  public descreverEspecie(reserva: Reserva): string {
    const pet = this.buscarPet(reserva.idPet);
    if (!pet) return '';
    return pet.especie === 'CAO' ? `Cão porte ${pet.porte}` : 'Gato';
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

  public cancelarReserva(event: Event, reserva: Reserva): void {
    if (!this.estaAgendada(reserva)) {
      this.toastr.error('Só reservas agendadas podem ser canceladas.');
      return;
    }

    const valorMulta = this.calcularMulta(reserva);

    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: `Multa de ${formatCurrency(valorMulta, 'pt-BR', 'R$')}. Confirmar?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim, cancelar',
      rejectLabel: 'Não',
      accept: () => this.confirmarCancelamento(reserva, valorMulta)
    });
  }

  private confirmarCancelamento(reserva: Reserva, valorMulta: number): void {
    this.reservaService.editar({ ...reserva, status: 'CANCELADA', valorMulta }).subscribe({
      next: () => {
        this.toastr.success(`Reserva cancelada. Multa: ${formatCurrency(valorMulta, 'pt-BR', 'R$')}.`);
        if (this.reservaEmEdicao?.id === reserva.id) {
          this.reservaEmEdicao = null;
        }
        this.listarReservas();
      },
      error: () => this.toastr.error('Não foi possível cancelar a reserva.')
    });
  }

  private calcularMulta(reserva: Reserva): number {
    const entrada = converterData(reserva.dataEntrada);
    entrada.setHours(HORA_ENTRADA);

    const horasAteEntrada = (entrada.getTime() - Date.now()) / MILISSEGUNDOS_POR_HORA;

    return horasAteEntrada < HORAS_SEM_MULTA ? reserva.valorDiaria : 0;
  }

  private buscarPet(idPet: number): Pet | undefined {
    return this.listaPets.find((pet) => pet.id === idPet);
  }

  private aplicarFiltro(): void {
    const filtro = this.filtroStatus.value;

    this.reservasExibidas = this.listaReservas
      .filter((reserva) => filtro === 'TODAS' || reserva.status === filtro)
      .sort((a, b) => a.dataEntrada.localeCompare(b.dataEntrada));
  }

  private listarPets(): void {
    this.petService.listar().subscribe({
      next: (pets) => this.listaPets = pets.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
      error: () => this.toastr.error('Não foi possível listar os pets.')
    });
  }

  private listarReservas(): void {
    this.reservaService.listar().subscribe({
      next: (reservas) => {
        this.listaReservas = reservas;
        this.aplicarFiltro();
      },
      error: () => this.toastr.error('Não foi possível listar as reservas.')
    });
  }
}
