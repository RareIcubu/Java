import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { DATE_FORMAT } from 'app/config/input.constants';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IInsurance, NewInsurance } from '../insurance.model';

export type PartialUpdateInsurance = Partial<IInsurance> & Pick<IInsurance, 'id'>;

type RestOf<T extends IInsurance | NewInsurance> = Omit<T, 'expiryDate'> & {
  expiryDate?: string | null;
};

export type RestInsurance = RestOf<IInsurance>;

export type NewRestInsurance = RestOf<NewInsurance>;

export type PartialUpdateRestInsurance = RestOf<PartialUpdateInsurance>;

@Injectable()
export class InsurancesService {
  readonly insurancesParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly insurancesResource = httpResource<RestInsurance[]>(() => {
    const params = this.insurancesParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of insurance that have been fetched. It is updated when the insurancesResource emits a new value.
   * In case of error while fetching the insurances, the signal is set to an empty array.
   */
  readonly insurances = computed(() =>
    (this.insurancesResource.hasValue() ? this.insurancesResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/insurances');

  protected convertValueFromServer(restInsurance: RestInsurance): IInsurance {
    return {
      ...restInsurance,
      expiryDate: restInsurance.expiryDate ? dayjs(restInsurance.expiryDate) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class InsuranceService extends InsurancesService {
  protected readonly http = inject(HttpClient);

  create(insurance: NewInsurance): Observable<IInsurance> {
    const copy = this.convertValueFromClient(insurance);
    return this.http.post<RestInsurance>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(insurance: IInsurance): Observable<IInsurance> {
    const copy = this.convertValueFromClient(insurance);
    return this.http
      .put<RestInsurance>(`${this.resourceUrl}/${encodeURIComponent(this.getInsuranceIdentifier(insurance))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(insurance: PartialUpdateInsurance): Observable<IInsurance> {
    const copy = this.convertValueFromClient(insurance);
    return this.http
      .patch<RestInsurance>(`${this.resourceUrl}/${encodeURIComponent(this.getInsuranceIdentifier(insurance))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<IInsurance> {
    return this.http
      .get<RestInsurance>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<IInsurance[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestInsurance[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getInsuranceIdentifier(insurance: Pick<IInsurance, 'id'>): number {
    return insurance.id;
  }

  compareInsurance(o1: Pick<IInsurance, 'id'> | null, o2: Pick<IInsurance, 'id'> | null): boolean {
    return o1 && o2 ? this.getInsuranceIdentifier(o1) === this.getInsuranceIdentifier(o2) : o1 === o2;
  }

  addInsuranceToCollectionIfMissing<Type extends Pick<IInsurance, 'id'>>(
    insuranceCollection: Type[],
    ...insurancesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const insurances: Type[] = insurancesToCheck.filter(isPresent);
    if (insurances.length > 0) {
      const insuranceCollectionIdentifiers = insuranceCollection.map(insuranceItem => this.getInsuranceIdentifier(insuranceItem));
      const insurancesToAdd = insurances.filter(insuranceItem => {
        const insuranceIdentifier = this.getInsuranceIdentifier(insuranceItem);
        if (insuranceCollectionIdentifiers.includes(insuranceIdentifier)) {
          return false;
        }
        insuranceCollectionIdentifiers.push(insuranceIdentifier);
        return true;
      });
      return [...insurancesToAdd, ...insuranceCollection];
    }
    return insuranceCollection;
  }

  protected convertValueFromClient<T extends IInsurance | NewInsurance | PartialUpdateInsurance>(insurance: T): RestOf<T> {
    return {
      ...insurance,
      expiryDate: insurance.expiryDate?.format(DATE_FORMAT) ?? null,
    };
  }

  protected convertResponseFromServer(res: RestInsurance): IInsurance {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestInsurance[]): IInsurance[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
