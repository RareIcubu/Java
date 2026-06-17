import { ICar, NewCar } from './car.model';

export const sampleWithRequiredData: ICar = {
  id: 4218,
  brand: 'dim yuck splendid',
  model: 'sans integer contrast',
  dailyRate: 5067.89,
  carType: 'SPORT',
};

export const sampleWithPartialData: ICar = {
  id: 19509,
  brand: 'supportive',
  model: 'astride',
  dailyRate: 10718.44,
  carType: 'SPORT',
};

export const sampleWithFullData: ICar = {
  id: 22796,
  brand: 'testimonial yahoo a',
  model: 'even parody',
  dailyRate: 12743.15,
  carType: 'HATCHBACK',
};

export const sampleWithNewData: NewCar = {
  brand: 'ick',
  model: 'consequently till ruin',
  dailyRate: 5450.16,
  carType: 'SPORT',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
