import { Component } from '@angular/core';
import { Subscription } from 'rxjs';
import { initials } from '../../../shared/helpers/list-filter-helper';
import { MessageHelperService } from '../../../shared/helpers/message-helper.service';
import { PopupHelperService } from '../../../shared/helpers/popup-helper.service';
import { CommonImportsModule } from '../../../shared/imports/commonImports.module';
import { PrimengImportsModule } from '../../../shared/imports/primengImports.module';
import { NotesApiService } from '../../../shared/services/apiServices/Demo/notes-api.service';
import { SidebarService } from '../../../shared/services/commonServices/sidebar.service';
import { NotesFormComponent } from './notes-form/notes-form.component';
import { NotesViewComponent } from './notes-view/notes-view.component';

@Component({
  selector: 'app-notes',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule,
  ],
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.scss'
})
export class NotesComponent {
  readonly initials = initials;
  private subscription = Subscription.EMPTY;
  notes: any[] = [];

  constructor(
    private notesApiService: NotesApiService,
    private popupHelper: PopupHelperService,
    private messageHelper: MessageHelperService,
    private sidebarService: SidebarService,
  ) { }

  ngOnInit(): void {
    this.loadNotes();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  loadNotes() {
    this.notesApiService.GetAllNotes().subscribe((result) => {
      if (!result.isSuccessful) {
        this.messageHelper.showErrorAlert(result.errorMessage || result.message);
        return;
      }
      this.notes = [...(result.dataSet ?? [])].sort((a, b) => Number(b.noteId) - Number(a.noteId));
    })
  }

  newNote() {
    this.openForm(0);
  }

  editNote(row: any) {
    this.openForm(row.noteId);
  }

  // popup form → closes with 'complete' after a successful save
  private openForm(noteId: number) {
    this.popupHelper.OpenModel(NotesFormComponent, { header: 'MANAGE NOTE', data: noteId, width: '50vw' })
      .subscribe((result: any) => {
        if (result === 'complete') this.loadNotes();
      });
  }

  // side panel → receives inputs through receivedDynamicSideBarData
  viewNote(row: any) {
    const isMobile = window.innerWidth <= 768;
    this.subscription = this.sidebarService.openSidebar({
      component: NotesViewComponent,
      inputs: { headerData: { parentComponent: 'NotesComponent' }, mainData: { noteId: row.noteId } },
      position: 'right',
      width: isMobile ? '100%' : '40%',
      header: 'Note Details',
    }).subscribe();
  }

  deleteNote(row: any) {
    this.messageHelper.ConfirmPopUp({
      message: `Are you sure you want to delete “${row.noteDetails}”?`,
      header: 'Confirm Deletion',
      icon: 'pi pi-exclamation-triangle'
    }, (confirmed: boolean) => {
      if (!confirmed) {
        this.messageHelper.showInfoAlert('Operation canceled!');
        return;
      }
      let requestBody = { noteId: row.noteId }
      this.notesApiService.DeleteNotes(requestBody).subscribe((result) => {
        if (result.isSuccessful) {
          this.messageHelper.showSuccessAlert(result.errorMessage || result.message || 'Note deleted successfully!');
          this.loadNotes();
        } else {
          this.messageHelper.showErrorAlert(result.errorMessage || result.message);
        }
      })
    });
  }
}
