import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { HttpResponse } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { ICar } from 'app/entities/car/car.model';
import { CarService } from 'app/entities/car/service/car.service';
import { IEquipment } from '../equipment.model';
import { EquipmentService } from '../service/equipment.service';

import { EquipmentFormService } from './equipment-form.service';
import { EquipmentUpdate } from './equipment-update';

describe('Equipment Management Update Component', () => {
  let comp: EquipmentUpdate;
  let fixture: ComponentFixture<EquipmentUpdate>;
  let activatedRoute: ActivatedRoute;
  let equipmentFormService: EquipmentFormService;
  let equipmentService: EquipmentService;
  let carService: CarService;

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

    fixture = TestBed.createComponent(EquipmentUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    equipmentFormService = TestBed.inject(EquipmentFormService);
    equipmentService = TestBed.inject(EquipmentService);
    carService = TestBed.inject(CarService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call Car query and add missing value', () => {
      const equipment: IEquipment = { id: 27075 };
      const cars: ICar[] = [{ id: 30624 }];
      equipment.cars = cars;

      const carCollection: ICar[] = [{ id: 30624 }];
      vitest.spyOn(carService, 'query').mockReturnValue(of(new HttpResponse({ body: carCollection })));
      const additionalCars = [...cars];
      const expectedCollection: ICar[] = [...additionalCars, ...carCollection];
      vitest.spyOn(carService, 'addCarToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ equipment });
      comp.ngOnInit();

      expect(carService.query).toHaveBeenCalled();
      expect(carService.addCarToCollectionIfMissing).toHaveBeenCalledWith(
        carCollection,
        ...additionalCars.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.carsSharedCollection()).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const equipment: IEquipment = { id: 27075 };
      const car: ICar = { id: 30624 };
      equipment.cars = [car];

      activatedRoute.data = of({ equipment });
      comp.ngOnInit();

      expect(comp.carsSharedCollection()).toContainEqual(car);
      expect(comp.equipment).toEqual(equipment);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IEquipment>();
      const equipment = { id: 169 };
      vitest.spyOn(equipmentFormService, 'getEquipment').mockReturnValue(equipment);
      vitest.spyOn(equipmentService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ equipment });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(equipment);
      saveSubject.complete();

      // THEN
      expect(equipmentFormService.getEquipment).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(equipmentService.update).toHaveBeenCalledWith(expect.objectContaining(equipment));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IEquipment>();
      const equipment = { id: 169 };
      vitest.spyOn(equipmentFormService, 'getEquipment').mockReturnValue({ id: null });
      vitest.spyOn(equipmentService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ equipment: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(equipment);
      saveSubject.complete();

      // THEN
      expect(equipmentFormService.getEquipment).toHaveBeenCalled();
      expect(equipmentService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IEquipment>();
      const equipment = { id: 169 };
      vitest.spyOn(equipmentService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ equipment });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(equipmentService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareCar', () => {
      it('should forward to carService', () => {
        const entity = { id: 30624 };
        const entity2 = { id: 14019 };
        vitest.spyOn(carService, 'compareCar');
        comp.compareCar(entity, entity2);
        expect(carService.compareCar).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
