import { IEquipment, NewEquipment } from './equipment.model';

export const sampleWithRequiredData: IEquipment = {
  id: 22961,
  name: 'shyly',
  price: 15827.37,
};

export const sampleWithPartialData: IEquipment = {
  id: 17098,
  name: 'promise',
  price: 29924.1,
};

export const sampleWithFullData: IEquipment = {
  id: 25969,
  name: 'trick',
  price: 24588.68,
};

export const sampleWithNewData: NewEquipment = {
  name: 'majestically',
  price: 28260.55,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
