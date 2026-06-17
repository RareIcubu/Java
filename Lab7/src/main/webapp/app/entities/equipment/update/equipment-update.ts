import { HttpResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable, finalize, map } from 'rxjs';

import { ICar } from 'app/entities/car/car.model';
import { CarService } from 'app/entities/car/service/car.service';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { IEquipment } from '../equipment.model';
import { EquipmentService } from '../service/equipment.service';

import { EquipmentFormGroup, EquipmentFormService } from './equipment-form.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'jhi-equipment-update',
  templateUrl: './equipment-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class EquipmentUpdate implements OnInit {
  readonly isSaving = signal(false);
  equipment: IEquipment | null = null;

  carsSharedCollection = signal<ICar[]>([]);

  protected equipmentService = inject(EquipmentService);
  protected equipmentFormService = inject(EquipmentFormService);
  protected carService = inject(CarService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: EquipmentFormGroup = this.equipmentFormService.createEquipmentFormGroup();

  compareCar = (o1: ICar | null, o2: ICar | null): boolean => this.carService.compareCar(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ equipment }) => {
      this.equipment = equipment;
      if (equipment) {
        this.updateForm(equipment);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const equipment = this.equipmentFormService.getEquipment(this.editForm);
    if (equipment.id === null) {
      this.subscribeToSaveResponse(this.equipmentService.create(equipment));
    } else {
      this.subscribeToSaveResponse(this.equipmentService.update(equipment));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IEquipment | null>): void {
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

  protected updateForm(equipment: IEquipment): void {
    this.equipment = equipment;
    this.equipmentFormService.resetForm(this.editForm, equipment);

    this.carsSharedCollection.update(cars => this.carService.addCarToCollectionIfMissing<ICar>(cars, ...(equipment.cars ?? [])));
  }

  protected loadRelationshipsOptions(): void {
    this.carService
      .query()
      .pipe(map((res: HttpResponse<ICar[]>) => res.body ?? []))
      .pipe(map((cars: ICar[]) => this.carService.addCarToCollectionIfMissing<ICar>(cars, ...(this.equipment?.cars ?? []))))
      .subscribe((cars: ICar[]) => this.carsSharedCollection.set(cars));
  }
}
