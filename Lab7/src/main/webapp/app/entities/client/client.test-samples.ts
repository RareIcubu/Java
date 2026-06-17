import { IClient, NewClient } from './client.model';

export const sampleWithRequiredData: IClient = {
  id: 16289,
  firstName: 'Ken',
  lastName: 'Bednar',
  email: 'Arnold14@hotmail.com',
};

export const sampleWithPartialData: IClient = {
  id: 13353,
  firstName: 'Ellen',
  lastName: 'Stark',
  email: 'Kamryn_Metz@hotmail.com',
};

export const sampleWithFullData: IClient = {
  id: 31496,
  firstName: 'Forrest',
  lastName: 'Vandervort',
  email: 'Valentine_Schiller80@gmail.com',
};

export const sampleWithNewData: NewClient = {
  firstName: 'Rico',
  lastName: 'Dooley',
  email: 'Ervin.Kuvalis@gmail.com',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
