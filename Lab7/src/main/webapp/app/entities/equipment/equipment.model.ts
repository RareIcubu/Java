import { ICar } from 'app/entities/car/car.model';

export interface IEquipment {
  id: number;
  name?: string | null;
  price?: number | null;
  cars?: ICar[] | null;
}

export type NewEquipment = Omit<IEquipment, 'id'> & { id: null };
