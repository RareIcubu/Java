import dayjs from 'dayjs/esm';

import { IInsurance, NewInsurance } from './insurance.model';

export const sampleWithRequiredData: IInsurance = {
  id: 31332,
  policyNumber: 'annually without',
  expiryDate: dayjs('2026-06-16'),
};

export const sampleWithPartialData: IInsurance = {
  id: 18332,
  policyNumber: 'what custody',
  expiryDate: dayjs('2026-06-17'),
};

export const sampleWithFullData: IInsurance = {
  id: 32663,
  policyNumber: 'oddball completion',
  expiryDate: dayjs('2026-06-17'),
};

export const sampleWithNewData: NewInsurance = {
  policyNumber: 'acceptable what gruesome',
  expiryDate: dayjs('2026-06-17'),
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
