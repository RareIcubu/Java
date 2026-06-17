import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { HttpResponse } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { IEquipment } from 'app/entities/equipment/equipment.model';
import { EquipmentService } from 'app/entities/equipment/service/equipment.service';
import { IInsurance } from 'app/entities/insurance/insurance.model';
import { InsuranceService } from 'app/entities/insurance/service/insurance.service';
import { ICar } from '../car.model';
import { CarService } from '../service/car.service';

import { CarFormService } from './car-form.service';
import { CarUpdate } from './car-update';

describe('Car Management Update Component', () => {
  let comp: CarUpdate;
  let fixture: ComponentFixture<CarUpdate>;
  let activatedRoute: ActivatedRoute;
  let carFormService: CarFormService;
  let carService: CarService;
  let insuranceService: InsuranceService;
  let equipmentService: EquipmentService;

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

    fixture = TestBed.createComponent(CarUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    carFormService = TestBed.inject(CarFormService);
    carService = TestBed.inject(CarService);
    insuranceService = TestBed.inject(InsuranceService);
    equipmentService = TestBed.inject(EquipmentService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call insurance query and add missing value', () => {
      const car: ICar = { id: 14019 };
      const insurance: IInsurance = { id: 10155 };
      car.insurance = insurance;

      const insuranceCollection: IInsurance[] = [{ id: 10155 }];
      vitest.spyOn(insuranceService, 'query').mockReturnValue(of(new HttpResponse({ body: insuranceCollection })));
      const expectedCollection: IInsurance[] = [insurance, ...insuranceCollection];
      vitest.spyOn(insuranceService, 'addInsuranceToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ car });
      comp.ngOnInit();

      expect(insuranceService.query).toHaveBeenCalled();
      expect(insuranceService.addInsuranceToCollectionIfMissing).toHaveBeenCalledWith(insuranceCollection, insurance);
      expect(comp.insurancesCollection()).toEqual(expectedCollection);
    });

    it('should call Equipment query and add missing value', () => {
      const car: ICar = { id: 14019 };
      const equipments: IEquipment[] = [{ id: 169 }];
      car.equipments = equipments;

      const equipmentCollection: IEquipment[] = [{ id: 169 }];
      vitest.spyOn(equipmentService, 'query').mockReturnValue(of(new HttpResponse({ body: equipmentCollection })));
      const additionalEquipments = [...equipments];
      const expectedCollection: IEquipment[] = [...additionalEquipments, ...equipmentCollection];
      vitest.spyOn(equipmentService, 'addEquipmentToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ car });
      comp.ngOnInit();

      expect(equipmentService.query).toHaveBeenCalled();
      expect(equipmentService.addEquipmentToCollectionIfMissing).toHaveBeenCalledWith(
        equipmentCollection,
        ...additionalEquipments.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.equipmentsSharedCollection()).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const car: ICar = { id: 14019 };
      const insurance: IInsurance = { id: 10155 };
      car.insurance = insurance;
      const equipment: IEquipment = { id: 169 };
      car.equipments = [equipment];

      activatedRoute.data = of({ car });
      comp.ngOnInit();

      expect(comp.insurancesCollection()).toContainEqual(insurance);
      expect(comp.equipmentsSharedCollection()).toContainEqual(equipment);
      expect(comp.car).toEqual(car);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ICar>();
      const car = { id: 30624 };
      vitest.spyOn(carFormService, 'getCar').mockReturnValue(car);
      vitest.spyOn(carService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ car });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(car);
      saveSubject.complete();

      // THEN
      expect(carFormService.getCar).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(carService.update).toHaveBeenCalledWith(expect.objectContaining(car));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ICar>();
      const car = { id: 30624 };
      vitest.spyOn(carFormService, 'getCar').mockReturnValue({ id: null });
      vitest.spyOn(carService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ car: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(car);
      saveSubject.complete();

      // THEN
      expect(carFormService.getCar).toHaveBeenCalled();
      expect(carService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<ICar>();
      const car = { id: 30624 };
      vitest.spyOn(carService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ car });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(carService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareInsurance', () => {
      it('should forward to insuranceService', () => {
        const entity = { id: 10155 };
        const entity2 = { id: 13270 };
        vitest.spyOn(insuranceService, 'compareInsurance');
        comp.compareInsurance(entity, entity2);
        expect(insuranceService.compareInsurance).toHaveBeenCalledWith(entity, entity2);
      });
    });

    describe('compareEquipment', () => {
      it('should forward to equipmentService', () => {
        const entity = { id: 169 };
        const entity2 = { id: 27075 };
        vitest.spyOn(equipmentService, 'compareEquipment');
        comp.compareEquipment(entity, entity2);
        expect(equipmentService.compareEquipment).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
