import { CarType } from 'app/entities/enumerations/car-type.model';
import { IEquipment } from 'app/entities/equipment/equipment.model';
import { IInsurance } from 'app/entities/insurance/insurance.model';

export interface ICar {
  id: number;
  brand?: string | null;
  model?: string | null;
  dailyRate?: number | null;
  carType?: keyof typeof CarType | null;
  insurance?: IInsurance | null;
  equipments?: IEquipment[] | null;
}

export type NewCar = Omit<ICar, 'id'> & { id: null };
