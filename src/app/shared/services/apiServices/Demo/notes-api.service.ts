import { Injectable } from '@angular/core';
import { DataAccessService } from '../data-access.service';
import { ResourceService } from '../resource.service';

@Injectable({
  providedIn: 'root'
})
export class NotesApiService {

  constructor(
    private dataAccessService: DataAccessService,
    private resources: ResourceService,
  ) { }

  CreateNotes(body: any) {
    return this.dataAccessService.POST(
      this.resources.demoModule.notes.createNotes,
      body
    ).pipe((result) => {
      return result
    })
  }

  GetAllNotes() {
    return this.dataAccessService.GET(
      this.resources.demoModule.notes.getAllNotes
    ).pipe((result) => {
      return result
    })
  }

  GetNotesById(noteId: any) {
    return this.dataAccessService.GET(
      this.resources.demoModule.notes.getNotesById + noteId
    ).pipe((result) => {
      return result
    })
  }

  UpdateNotes(body: any) {
    return this.dataAccessService.PUT(
      this.resources.demoModule.notes.updateNotes,
      body
    ).pipe((result) => {
      return result
    })
  }

  DeleteNotes(body: any) {
    return this.dataAccessService.DELETE(
      this.resources.demoModule.notes.deleteNotes,
      body
    ).pipe((result) => {
      return result
    })
  }
}
