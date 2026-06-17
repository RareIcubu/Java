import dayjs from 'dayjs/esm';

export interface IInsurance {
  id: number;
  policyNumber?: string | null;
  expiryDate?: dayjs.Dayjs | null;
}

export type NewInsurance = Omit<IInsurance, 'id'> & { id: null };
