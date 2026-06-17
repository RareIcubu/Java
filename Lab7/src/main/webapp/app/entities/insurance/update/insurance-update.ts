import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap/datepicker';
import { TranslateModule } from '@ngx-translate/core';
import { Observable, finalize } from 'rxjs';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { IInsurance } from '../insurance.model';
import { InsuranceService } from '../service/insurance.service';

import { InsuranceFormGroup, InsuranceFormService } from './insurance-form.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'jhi-insurance-update',
  templateUrl: './insurance-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule, NgbInputDatepicker],
})
export class InsuranceUpdate implements OnInit {
  readonly isSaving = signal(false);
  insurance: IInsurance | null = null;

  protected insuranceService = inject(InsuranceService);
  protected insuranceFormService = inject(InsuranceFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: InsuranceFormGroup = this.insuranceFormService.createInsuranceFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ insurance }) => {
      this.insurance = insurance;
      if (insurance) {
        this.updateForm(insurance);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const insurance = this.insuranceFormService.getInsurance(this.editForm);
    if (insurance.id === null) {
      this.subscribeToSaveResponse(this.insuranceService.create(insurance));
    } else {
      this.subscribeToSaveResponse(this.insuranceService.update(insurance));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IInsurance | null>): void {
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

  protected updateForm(insurance: IInsurance): void {
    this.insurance = insurance;
    this.insuranceFormService.resetForm(this.editForm, insurance);
  }
}
