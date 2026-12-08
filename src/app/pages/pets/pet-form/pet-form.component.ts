import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Especie, Pet, Porte } from 'src/app/models/pet';
import { PetService } from 'src/app/services/pet.service';
import { dataNaoFuturaValidator } from 'src/app/utils/data-nao-futura.validator';
import { converterData, converterParaTexto } from 'src/app/utils/datas';

@Component({
  selector: 'app-pet-form',
  templateUrl: './pet-form.component.html',
  styleUrl: './pet-form.component.scss'
})
export class PetFormComponent implements OnInit {
  @Input() set petEmEdicao(pet: Pet | null) {
    this.pet = pet;
    this.preencherFormulario();
  }

  @Output() salvo = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  public pet: Pet | null = null;

  public especies: { valor: Especie; descricao: string }[] = [
    { valor: 'CAO', descricao: 'Cão' },
    { valor: 'GATO', descricao: 'Gato' }
  ];

  public portes: Porte[] = ['P', 'M', 'G'];
  public hoje = new Date();

  public formPet = new FormGroup({
    nome: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(60)]
    }),
    especie: new FormControl<Especie | null>(null, Validators.required),
    porte: new FormControl<Porte | null>(null),
    dataNascimento: new FormControl<Date | null>(null, [Validators.required, dataNaoFuturaValidator()]),
    validadeVacina: new FormControl<Date | null>(null, Validators.required),
    nomeTutor: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(60)]
    }),
    telefoneTutor: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/)]
    })
  });

  constructor(
    private petService: PetService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.formPet.controls.especie.valueChanges.subscribe((especie) => this.atualizarPorte(especie));
  }

  get ehCao(): boolean {
    return this.formPet.controls.especie.value === 'CAO';
  }

  public campoInvalido(campo: string): boolean {
    const controle = this.formPet.get(campo);
    return !!controle && controle.invalid && controle.touched;
  }

  public salvar(): void {
    if (this.formPet.invalid) {
      this.formPet.markAllAsTouched();
      this.toastr.error('Verifique os campos marcados.');
      return;
    }

    const dadosPet = this.montarPet();
    const operacao = this.pet
      ? this.petService.editar({ ...dadosPet, id: this.pet.id })
      : this.petService.cadastrar(dadosPet);
    const mensagem = this.pet ? 'Pet alterado.' : 'Pet cadastrado.';

    operacao.subscribe({
      next: () => {
        this.toastr.success(mensagem);
        this.formPet.reset();
        this.salvo.emit();
      },
      error: () => this.toastr.error('Não foi possível salvar o pet.')
    });
  }

  public cancelar(): void {
    this.cancelado.emit();
  }

  private atualizarPorte(especie: Especie | null): void {
    const porte = this.formPet.controls.porte;

    if (especie === 'CAO') {
      porte.setValidators(Validators.required);
    } else {
      porte.clearValidators();
      porte.setValue(null);
    }

    porte.updateValueAndValidity();
  }

  private preencherFormulario(): void {
    if (this.pet) {
      this.formPet.reset({
        ...this.pet,
        dataNascimento: converterData(this.pet.dataNascimento),
        validadeVacina: converterData(this.pet.validadeVacina)
      });
    } else {
      this.formPet.reset();
    }
  }

  private montarPet(): Omit<Pet, 'id'> {
    const valores = this.formPet.getRawValue();

    return {
      nome: valores.nome.trim(),
      especie: valores.especie as Especie,
      porte: valores.porte,
      dataNascimento: converterParaTexto(valores.dataNascimento as Date),
      validadeVacina: converterParaTexto(valores.validadeVacina as Date),
      nomeTutor: valores.nomeTutor.trim(),
      telefoneTutor: this.formatarTelefone(valores.telefoneTutor)
    };
  }

  private formatarTelefone(telefone: string): string {
    const digitos = telefone.replace(/\D/g, '');
    const prefixo = digitos.slice(2, digitos.length - 4);
    return `(${digitos.slice(0, 2)}) ${prefixo}-${digitos.slice(-4)}`;
  }
}
