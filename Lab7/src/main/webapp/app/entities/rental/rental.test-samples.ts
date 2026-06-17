import dayjs from 'dayjs/esm';

import { IRental, NewRental } from './rental.model';

export const sampleWithRequiredData: IRental = {
  id: 5216,
  startDate: dayjs('2026-06-16'),
  endDate: dayjs('2026-06-16'),
  totalCost: 6531.77,
};

export const sampleWithPartialData: IRental = {
  id: 28577,
  startDate: dayjs('2026-06-16'),
  endDate: dayjs('2026-06-17'),
  totalCost: 4462.19,
};

export const sampleWithFullData: IRental = {
  id: 4722,
  startDate: dayjs('2026-06-16'),
  endDate: dayjs('2026-06-17'),
  totalCost: 2444.61,
};

export const sampleWithNewData: NewRental = {
  startDate: dayjs('2026-06-17'),
  endDate: dayjs('2026-06-17'),
  totalCost: 1066.05,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
