import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import { Observable } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IEquipment, NewEquipment } from '../equipment.model';

export type PartialUpdateEquipment = Partial<IEquipment> & Pick<IEquipment, 'id'>;

@Injectable()
export class EquipmentsService {
  readonly equipmentsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly equipmentsResource = httpResource<IEquipment[]>(() => {
    const params = this.equipmentsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of equipment that have been fetched. It is updated when the equipmentsResource emits a new value.
   * In case of error while fetching the equipments, the signal is set to an empty array.
   */
  readonly equipments = computed(() => (this.equipmentsResource.hasValue() ? this.equipmentsResource.value() : []));
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/equipment');
}

@Injectable({ providedIn: 'root' })
export class EquipmentService extends EquipmentsService {
  protected readonly http = inject(HttpClient);

  create(equipment: NewEquipment): Observable<IEquipment> {
    return this.http.post<IEquipment>(this.resourceUrl, equipment);
  }

  update(equipment: IEquipment): Observable<IEquipment> {
    return this.http.put<IEquipment>(`${this.resourceUrl}/${encodeURIComponent(this.getEquipmentIdentifier(equipment))}`, equipment);
  }

  partialUpdate(equipment: PartialUpdateEquipment): Observable<IEquipment> {
    return this.http.patch<IEquipment>(`${this.resourceUrl}/${encodeURIComponent(this.getEquipmentIdentifier(equipment))}`, equipment);
  }

  find(id: number): Observable<IEquipment> {
    return this.http.get<IEquipment>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  query(req?: any): Observable<HttpResponse<IEquipment[]>> {
    const options = createRequestOption(req);
    return this.http.get<IEquipment[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getEquipmentIdentifier(equipment: Pick<IEquipment, 'id'>): number {
    return equipment.id;
  }

  compareEquipment(o1: Pick<IEquipment, 'id'> | null, o2: Pick<IEquipment, 'id'> | null): boolean {
    return o1 && o2 ? this.getEquipmentIdentifier(o1) === this.getEquipmentIdentifier(o2) : o1 === o2;
  }

  addEquipmentToCollectionIfMissing<Type extends Pick<IEquipment, 'id'>>(
    equipmentCollection: Type[],
    ...equipmentsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const equipments: Type[] = equipmentsToCheck.filter(isPresent);
    if (equipments.length > 0) {
      const equipmentCollectionIdentifiers = equipmentCollection.map(equipmentItem => this.getEquipmentIdentifier(equipmentItem));
      const equipmentsToAdd = equipments.filter(equipmentItem => {
        const equipmentIdentifier = this.getEquipmentIdentifier(equipmentItem);
        if (equipmentCollectionIdentifiers.includes(equipmentIdentifier)) {
          return false;
        }
        equipmentCollectionIdentifiers.push(equipmentIdentifier);
        return true;
      });
      return [...equipmentsToAdd, ...equipmentCollection];
    }
    return equipmentCollection;
  }
}
