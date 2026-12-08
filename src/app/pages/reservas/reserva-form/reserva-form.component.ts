import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Pet, Porte } from 'src/app/models/pet';
import { Reserva } from 'src/app/models/reserva';
import { ReservaService } from 'src/app/services/reserva.service';
import { converterData, converterParaTexto, dataAtual } from 'src/app/utils/datas';
import { saidaDepoisDaEntradaValidator } from 'src/app/utils/saida-depois-da-entrada.validator';

const VALOR_DIARIA_CAO: Record<Porte, number> = { P: 60, M: 80, G: 100 };
const VALOR_DIARIA_GATO = 50;
const VALOR_BANHO = 40;
const MAXIMO_DIARIAS = 30;
const DIARIAS_PARA_DESCONTO = 7;
const PERCENTUAL_DESCONTO = 0.1;
const MILISSEGUNDOS_POR_DIA = 24 * 60 * 60 * 1000;

@Component({
  selector: 'app-reserva-form',
  templateUrl: './reserva-form.component.html'
})
export class ReservaFormComponent {
  @Input() set listaPets(pets: Pet[]) {
    this.pets = pets;
    this.opcoesPets = pets.map((pet) => ({ valor: pet.id, descricao: this.descreverPet(pet) }));
  }

  @Input() listaReservas: Reserva[] = [];

  @Input() set reservaEmEdicao(reserva: Reserva | null) {
    this.reserva = reserva;
    this.preencherFormulario();
  }

  @Output() salvo = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  public reserva: Reserva | null = null;
  public opcoesPets: { valor: number; descricao: string }[] = [];
  public valorBanho = VALOR_BANHO;
  private pets: Pet[] = [];

  public formReserva = new FormGroup({
    idPet: new FormControl<number | null>(null, Validators.required),
    dataEntrada: new FormControl<Date | null>(null, Validators.required),
    dataSaida: new FormControl<Date | null>(null, Validators.required),
    incluiBanho: new FormControl(false, { nonNullable: true })
  }, { validators: saidaDepoisDaEntradaValidator('dataEntrada', 'dataSaida') });

  constructor(
    private reservaService: ReservaService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private currencyPipe: CurrencyPipe
  ) { }

  get periodoInvalido(): boolean {
    return this.formReserva.hasError('saidaAntesDaEntrada') && this.formReserva.controls.dataSaida.touched;
  }

  public campoInvalido(campo: string): boolean {
    const controle = this.formReserva.get(campo);
    return !!controle && controle.invalid && controle.touched;
  }

  public salvar(): void {
    if (this.formReserva.invalid) {
      this.formReserva.markAllAsTouched();
      this.toastr.error('Verifique os campos marcados.', 'Erro');
      return;
    }

    if (this.reserva && this.reserva.status !== 'AGENDADA') {
      this.toastr.error('Só reservas agendadas podem ser editadas.', 'Erro');
      return;
    }

    const { idPet, incluiBanho, ...periodo } = this.formReserva.getRawValue();
    const dataEntrada = converterParaTexto(periodo.dataEntrada as Date);
    const dataSaida = converterParaTexto(periodo.dataSaida as Date);
    const pet = this.pets.find((petCadastrado) => petCadastrado.id === idPet);

    if (!pet) {
      this.toastr.error('Pet não encontrado.', 'Erro');
      return;
    }

    const dataCadastro = this.reserva ? this.reserva.dataCadastro : dataAtual();
    const quantidadeDiarias = this.calcularDiarias(dataEntrada, dataSaida);
    const erro = this.validarRegras(pet, dataCadastro, dataEntrada, dataSaida, quantidadeDiarias);

    if (erro) {
      this.toastr.error(erro, 'Erro');
      return;
    }

    const valorDiaria = this.obterValorDiaria(pet);
    const valorDiarias = quantidadeDiarias * valorDiaria;
    const valorDesconto = quantidadeDiarias >= DIARIAS_PARA_DESCONTO
      ? this.arredondar(valorDiarias * PERCENTUAL_DESCONTO)
      : 0;
    const valorTotal = this.arredondar(valorDiarias - valorDesconto + (incluiBanho ? VALOR_BANHO : 0));

    const dadosReserva: Omit<Reserva, 'id'> = {
      idPet: pet.id,
      dataCadastro,
      dataEntrada,
      dataSaida,
      incluiBanho,
      status: 'AGENDADA',
      quantidadeDiarias,
      valorDiaria,
      valorDesconto,
      valorTotal,
      valorMulta: 0
    };

    const operacao = this.reserva
      ? this.reservaService.editar({ ...dadosReserva, id: this.reserva.id })
      : this.reservaService.cadastrar(dadosReserva);
    const valorFormatado = this.formatarValor(valorTotal);
    const mensagem = this.reserva
      ? `Reserva alterada. Novo valor: ${valorFormatado}.`
      : `Reserva cadastrada. Valor: ${valorFormatado}.`;

    operacao.subscribe({
      next: () => {
        this.toastr.success(mensagem, 'Sucesso');
        this.formReserva.reset();
        this.salvo.emit();
      },
      error: () => this.toastr.error('Não foi possível salvar a reserva.', 'Erro')
    });
  }

  public cancelar(): void {
    this.cancelado.emit();
  }

  private validarRegras(
    pet: Pet,
    dataCadastro: string,
    dataEntrada: string,
    dataSaida: string,
    quantidadeDiarias: number
  ): string | null {
    if (dataEntrada < dataCadastro) {
      return `A entrada não pode ser anterior à data de cadastro da reserva (${this.formatarData(dataCadastro)}).`;
    }

    if (quantidadeDiarias > MAXIMO_DIARIAS) {
      return `A estadia pode ter no máximo ${MAXIMO_DIARIAS} diárias (informado: ${quantidadeDiarias}).`;
    }

    if (pet.validadeVacina < dataSaida) {
      return `A vacina do pet ${pet.nome} vence em ${this.formatarData(pet.validadeVacina)}, antes da saída em ${this.formatarData(dataSaida)}.`;
    }

    const reservaConflitante = this.buscarReservaConflitante(pet.id, dataEntrada, dataSaida);
    if (reservaConflitante) {
      return `O pet ${pet.nome} já possui reserva agendada entre ${this.formatarData(reservaConflitante.dataEntrada)} e ${this.formatarData(reservaConflitante.dataSaida)}.`;
    }

    return null;
  }

  private buscarReservaConflitante(idPet: number, dataEntrada: string, dataSaida: string): Reserva | undefined {
    return this.listaReservas.find((reserva) =>
      reserva.idPet === idPet
      && reserva.status === 'AGENDADA'
      && reserva.id !== this.reserva?.id
      && dataEntrada < reserva.dataSaida
      && reserva.dataEntrada < dataSaida
    );
  }

  private calcularDiarias(dataEntrada: string, dataSaida: string): number {
    const diferenca = converterData(dataSaida).getTime() - converterData(dataEntrada).getTime();
    return Math.round(diferenca / MILISSEGUNDOS_POR_DIA);
  }

  private obterValorDiaria(pet: Pet): number {
    return pet.especie === 'CAO' && pet.porte ? VALOR_DIARIA_CAO[pet.porte] : VALOR_DIARIA_GATO;
  }

  private arredondar(valor: number): number {
    return Math.round((valor + Number.EPSILON) * 100) / 100;
  }

  private descreverPet(pet: Pet): string {
    const especie = pet.especie === 'CAO' ? `cão ${pet.porte}` : 'gato';
    return `${pet.nome} (${especie}, vacina até ${this.formatarData(pet.validadeVacina)})`;
  }

  private formatarData(data: string): string {
    return this.datePipe.transform(data, 'dd/MM/yyyy') ?? '';
  }

  private formatarValor(valor: number): string {
    return this.currencyPipe.transform(valor) ?? '';
  }

  private preencherFormulario(): void {
    if (this.reserva) {
      this.formReserva.reset({
        idPet: this.reserva.idPet,
        dataEntrada: converterData(this.reserva.dataEntrada),
        dataSaida: converterData(this.reserva.dataSaida),
        incluiBanho: this.reserva.incluiBanho
      });
    } else {
      this.formReserva.reset();
    }
  }
}
