import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../equipment.test-samples';

import { EquipmentFormService } from './equipment-form.service';

describe('Equipment Form Service', () => {
  let service: EquipmentFormService;

  beforeEach(() => {
    service = TestBed.inject(EquipmentFormService);
  });

  describe('Service methods', () => {
    describe('createEquipmentFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createEquipmentFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            name: expect.any(Object),
            price: expect.any(Object),
            cars: expect.any(Object),
          }),
        );
      });

      it('passing IEquipment should create a new form with FormGroup', () => {
        const formGroup = service.createEquipmentFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            name: expect.any(Object),
            price: expect.any(Object),
            cars: expect.any(Object),
          }),
        );
      });
    });

    describe('getEquipment', () => {
      it('should return NewEquipment for default Equipment initial value', () => {
        const formGroup = service.createEquipmentFormGroup(sampleWithNewData);

        const equipment = service.getEquipment(formGroup);

        expect(equipment).toMatchObject(sampleWithNewData);
      });

      it('should return NewEquipment for empty Equipment initial value', () => {
        const formGroup = service.createEquipmentFormGroup();

        const equipment = service.getEquipment(formGroup);

        expect(equipment).toMatchObject({});
      });

      it('should return IEquipment', () => {
        const formGroup = service.createEquipmentFormGroup(sampleWithRequiredData);

        const equipment = service.getEquipment(formGroup);

        expect(equipment).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IEquipment should not enable id FormControl', () => {
        const formGroup = service.createEquipmentFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewEquipment should disable id FormControl', () => {
        const formGroup = service.createEquipmentFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
