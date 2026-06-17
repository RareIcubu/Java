import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { IEquipment, NewEquipment } from '../equipment.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IEquipment for edit and NewEquipmentFormGroupInput for create.
 */
type EquipmentFormGroupInput = IEquipment | PartialWithRequiredKeyOf<NewEquipment>;

type EquipmentFormDefaults = Pick<NewEquipment, 'id' | 'cars'>;

type EquipmentFormGroupContent = {
  id: FormControl<IEquipment['id'] | NewEquipment['id']>;
  name: FormControl<IEquipment['name']>;
  price: FormControl<IEquipment['price']>;
  cars: FormControl<IEquipment['cars']>;
};

export type EquipmentFormGroup = FormGroup<EquipmentFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class EquipmentFormService {
  createEquipmentFormGroup(equipment?: EquipmentFormGroupInput): EquipmentFormGroup {
    const equipmentRawValue = {
      ...this.getFormDefaults(),
      ...(equipment ?? { id: null }),
    };
    return new FormGroup<EquipmentFormGroupContent>({
      id: new FormControl(
        { value: equipmentRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      name: new FormControl(equipmentRawValue.name, {
        validators: [Validators.required],
      }),
      price: new FormControl(equipmentRawValue.price, {
        validators: [Validators.required],
      }),
      cars: new FormControl(equipmentRawValue.cars ?? []),
    });
  }

  getEquipment(form: EquipmentFormGroup): IEquipment | NewEquipment {
    return form.getRawValue();
  }

  resetForm(form: EquipmentFormGroup, equipment: EquipmentFormGroupInput): void {
    const equipmentRawValue = { ...this.getFormDefaults(), ...equipment };
    form.reset({
      ...equipmentRawValue,
      id: { value: equipmentRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): EquipmentFormDefaults {
    return {
      id: null,
      cars: [],
    };
  }
}
