import { Injectable } from '@angular/core';
import { DataAccessService } from '../data-access.service';
import { ResourceService } from '../resource.service';

// POST api/v1/system/version (no token): the initial call that confirms the backend is reachable
// and returns its name, version and environment.
@Injectable({
  providedIn: 'root'
})
export class SystemApiService {

  constructor(
    private dataAccessService: DataAccessService,
    private resources: ResourceService,
  ) { }

  GetVersion(clientVersion: string) {
    return this.dataAccessService._POST(
      this.resources.system.version,
      { clientVersion },
      false
    ).pipe((result) => {
      return result
    })
  }
}
