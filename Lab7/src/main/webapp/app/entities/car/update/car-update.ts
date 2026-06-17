import { HttpResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable, finalize, map } from 'rxjs';

import { CarType } from 'app/entities/enumerations/car-type.model';
import { IEquipment } from 'app/entities/equipment/equipment.model';
import { EquipmentService } from 'app/entities/equipment/service/equipment.service';
import { IInsurance } from 'app/entities/insurance/insurance.model';
import { InsuranceService } from 'app/entities/insurance/service/insurance.service';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { ICar } from '../car.model';
import { CarService } from '../service/car.service';

import { CarFormGroup, CarFormService } from './car-form.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'jhi-car-update',
  templateUrl: './car-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class CarUpdate implements OnInit {
  readonly isSaving = signal(false);
  car: ICar | null = null;
  carTypeValues = Object.keys(CarType);

  insurancesCollection = signal<IInsurance[]>([]);
  equipmentsSharedCollection = signal<IEquipment[]>([]);

  protected carService = inject(CarService);
  protected carFormService = inject(CarFormService);
  protected insuranceService = inject(InsuranceService);
  protected equipmentService = inject(EquipmentService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: CarFormGroup = this.carFormService.createCarFormGroup();

  compareInsurance = (o1: IInsurance | null, o2: IInsurance | null): boolean => this.insuranceService.compareInsurance(o1, o2);

  compareEquipment = (o1: IEquipment | null, o2: IEquipment | null): boolean => this.equipmentService.compareEquipment(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ car }) => {
      this.car = car;
      if (car) {
        this.updateForm(car);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const car = this.carFormService.getCar(this.editForm);
    if (car.id === null) {
      this.subscribeToSaveResponse(this.carService.create(car));
    } else {
      this.subscribeToSaveResponse(this.carService.update(car));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ICar | null>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving.set(false);
  }

  protected updateForm(car: ICar): void {
    this.car = car;
    this.carFormService.resetForm(this.editForm, car);

    this.insurancesCollection.set(
      this.insuranceService.addInsuranceToCollectionIfMissing<IInsurance>(this.insurancesCollection(), car.insurance),
    );
    this.equipmentsSharedCollection.update(equipments =>
      this.equipmentService.addEquipmentToCollectionIfMissing<IEquipment>(equipments, ...(car.equipments ?? [])),
    );
  }

  protected loadRelationshipsOptions(): void {
    this.insuranceService
      .query({ filter: 'car-is-null' })
      .pipe(map((res: HttpResponse<IInsurance[]>) => res.body ?? []))
      .pipe(
        map((insurances: IInsurance[]) =>
          this.insuranceService.addInsuranceToCollectionIfMissing<IInsurance>(insurances, this.car?.insurance),
        ),
      )
      .subscribe((insurances: IInsurance[]) => this.insurancesCollection.set(insurances));

    this.equipmentService
      .query()
      .pipe(map((res: HttpResponse<IEquipment[]>) => res.body ?? []))
      .pipe(
        map((equipments: IEquipment[]) =>
          this.equipmentService.addEquipmentToCollectionIfMissing<IEquipment>(equipments, ...(this.car?.equipments ?? [])),
        ),
      )
      .subscribe((equipments: IEquipment[]) => this.equipmentsSharedCollection.set(equipments));
  }
}
