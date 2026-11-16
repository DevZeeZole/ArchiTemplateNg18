import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

// Every API url lives here. Mirror ApiServer/Common/ApplicationRoute.cs:
//   <X>RouteRoot = api/v1/<module>/<x-kebab>  →  private <X> = this.<Module> + '<x-kebab>/'
@Injectable({
  providedIn: 'root',
})
export class ResourceService {
  constructor() { }
  Host = environment.apiUrl;

  //--------------------------------------- Modules ---------------------------------------
  private System = this.Host + '/system/';
  private Demo = this.Host + '/demo/';

  //--------------------------------------- Demo ---------------------------------------
  private Notes = this.Demo + 'notes/';

  // Backend status (ApplicationRoute.SystemRoutes).
  system = {
    version: this.System + 'version',
  }

  // Reference module (ApplicationRoute.NotesRoutes).
  demoModule = {
    notes: {
      createNotes: this.Notes + 'create-notes',
      getAllNotes: this.Notes + 'get-all-notes',
      getNotesById: this.Notes + 'get-notes-by-id/',
      updateNotes: this.Notes + 'update-notes',
      deleteNotes: this.Notes + 'delete-notes',
    }
  }
}
