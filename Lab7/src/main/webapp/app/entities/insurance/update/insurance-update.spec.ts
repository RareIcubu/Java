import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { IInsurance } from '../insurance.model';
import { InsuranceService } from '../service/insurance.service';

import { InsuranceFormService } from './insurance-form.service';
import { InsuranceUpdate } from './insurance-update';

describe('Insurance Management Update Component', () => {
  let comp: InsuranceUpdate;
  let fixture: ComponentFixture<InsuranceUpdate>;
  let activatedRoute: ActivatedRoute;
  let insuranceFormService: InsuranceFormService;
  let insuranceService: InsuranceService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(InsuranceUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    insuranceFormService = TestBed.inject(InsuranceFormService);
    insuranceService = TestBed.inject(InsuranceService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const insurance: IInsurance = { id: 13270 };

      activatedRoute.data = of({ insurance });
      comp.ngOnInit();

      expect(comp.insurance).toEqual(insurance);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IInsurance>();
      const insurance = { id: 10155 };
      vitest.spyOn(insuranceFormService, 'getInsurance').mockReturnValue(insurance);
      vitest.spyOn(insuranceService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ insurance });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(insurance);
      saveSubject.complete();

      // THEN
      expect(insuranceFormService.getInsurance).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(insuranceService.update).toHaveBeenCalledWith(expect.objectContaining(insurance));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IInsurance>();
      const insurance = { id: 10155 };
      vitest.spyOn(insuranceFormService, 'getInsurance').mockReturnValue({ id: null });
      vitest.spyOn(insuranceService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ insurance: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(insurance);
      saveSubject.complete();

      // THEN
      expect(insuranceFormService.getInsurance).toHaveBeenCalled();
      expect(insuranceService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IInsurance>();
      const insurance = { id: 10155 };
      vitest.spyOn(insuranceService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ insurance });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(insuranceService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
