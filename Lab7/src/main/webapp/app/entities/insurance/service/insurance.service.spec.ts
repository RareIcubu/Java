import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { DATE_FORMAT } from 'app/config/input.constants';
import { IInsurance } from '../insurance.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../insurance.test-samples';

import { InsuranceService, RestInsurance } from './insurance.service';

const requireRestSample: RestInsurance = {
  ...sampleWithRequiredData,
  expiryDate: sampleWithRequiredData.expiryDate?.format(DATE_FORMAT),
};

describe('Insurance Service', () => {
  let service: InsuranceService;
  let httpMock: HttpTestingController;
  let expectedResult: IInsurance | IInsurance[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(InsuranceService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Service methods', () => {
    it('should find an element', () => {
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.find(123).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should create a Insurance', () => {
      const insurance = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(insurance).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a Insurance', () => {
      const insurance = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(insurance).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should partial update a Insurance', () => {
      const patchObject = { ...sampleWithPartialData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.partialUpdate(patchObject).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PATCH' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of Insurance', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      httpMock.verify();
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a Insurance', () => {
      service.delete(123).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests.length).toBe(1);
    });

    describe('addInsuranceToCollectionIfMissing', () => {
      it('should add a Insurance to an empty array', () => {
        const insurance: IInsurance = sampleWithRequiredData;
        expectedResult = service.addInsuranceToCollectionIfMissing([], insurance);
        expect(expectedResult).toEqual([insurance]);
      });

      it('should not add a Insurance to an array that contains it', () => {
        const insurance: IInsurance = sampleWithRequiredData;
        const insuranceCollection: IInsurance[] = [
          {
            ...insurance,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addInsuranceToCollectionIfMissing(insuranceCollection, insurance);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a Insurance to an array that doesn't contain it", () => {
        const insurance: IInsurance = sampleWithRequiredData;
        const insuranceCollection: IInsurance[] = [sampleWithPartialData];
        expectedResult = service.addInsuranceToCollectionIfMissing(insuranceCollection, insurance);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(insurance);
      });

      it('should add only unique Insurance to an array', () => {
        const insuranceArray: IInsurance[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const insuranceCollection: IInsurance[] = [sampleWithRequiredData];
        expectedResult = service.addInsuranceToCollectionIfMissing(insuranceCollection, ...insuranceArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const insurance: IInsurance = sampleWithRequiredData;
        const insurance2: IInsurance = sampleWithPartialData;
        expectedResult = service.addInsuranceToCollectionIfMissing([], insurance, insurance2);
        expect(expectedResult).toEqual([insurance, insurance2]);
      });

      it('should accept null and undefined values', () => {
        const insurance: IInsurance = sampleWithRequiredData;
        expectedResult = service.addInsuranceToCollectionIfMissing([], null, insurance, undefined);
        expect(expectedResult).toEqual([insurance]);
      });

      it('should return initial array if no Insurance is added', () => {
        const insuranceCollection: IInsurance[] = [sampleWithRequiredData];
        expectedResult = service.addInsuranceToCollectionIfMissing(insuranceCollection, undefined, null);
        expect(expectedResult).toEqual(insuranceCollection);
      });
    });

    describe('compareInsurance', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareInsurance(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 10155 };
        const entity2 = null;

        const compareResult1 = service.compareInsurance(entity1, entity2);
        const compareResult2 = service.compareInsurance(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 10155 };
        const entity2 = { id: 13270 };

        const compareResult1 = service.compareInsurance(entity1, entity2);
        const compareResult2 = service.compareInsurance(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey matches', () => {
        const entity1 = { id: 10155 };
        const entity2 = { id: 10155 };

        const compareResult1 = service.compareInsurance(entity1, entity2);
        const compareResult2 = service.compareInsurance(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});
