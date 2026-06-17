import dayjs from 'dayjs/esm';

import { IClient } from 'app/entities/client/client.model';

export interface IRental {
  id: number;
  startDate?: dayjs.Dayjs | null;
  endDate?: dayjs.Dayjs | null;
  totalCost?: number | null;
  client?: IClient | null;
}

export type NewRental = Omit<IRental, 'id'> & { id: null };
