import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { IInsurance, NewInsurance } from '../insurance.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IInsurance for edit and NewInsuranceFormGroupInput for create.
 */
type InsuranceFormGroupInput = IInsurance | PartialWithRequiredKeyOf<NewInsurance>;

type InsuranceFormDefaults = Pick<NewInsurance, 'id'>;

type InsuranceFormGroupContent = {
  id: FormControl<IInsurance['id'] | NewInsurance['id']>;
  policyNumber: FormControl<IInsurance['policyNumber']>;
  expiryDate: FormControl<IInsurance['expiryDate']>;
};

export type InsuranceFormGroup = FormGroup<InsuranceFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class InsuranceFormService {
  createInsuranceFormGroup(insurance?: InsuranceFormGroupInput): InsuranceFormGroup {
    const insuranceRawValue = {
      ...this.getFormDefaults(),
      ...(insurance ?? { id: null }),
    };
    return new FormGroup<InsuranceFormGroupContent>({
      id: new FormControl(
        { value: insuranceRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      policyNumber: new FormControl(insuranceRawValue.policyNumber, {
        validators: [Validators.required],
      }),
      expiryDate: new FormControl(insuranceRawValue.expiryDate, {
        validators: [Validators.required],
      }),
    });
  }

  getInsurance(form: InsuranceFormGroup): IInsurance | NewInsurance {
    return form.getRawValue();
  }

  resetForm(form: InsuranceFormGroup, insurance: InsuranceFormGroupInput): void {
    const insuranceRawValue = { ...this.getFormDefaults(), ...insurance };
    form.reset({
      ...insuranceRawValue,
      id: { value: insuranceRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): InsuranceFormDefaults {
    return {
      id: null,
    };
  }
}
