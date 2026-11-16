import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonStatusEnum } from '../../../../shared/enums/common-status-enum';
import { MessageHelperService } from '../../../../shared/helpers/message-helper.service';
import { UtilityHelperService } from '../../../../shared/helpers/utility-helper.service';
import { CommonImportsModule } from '../../../../shared/imports/commonImports.module';
import { PrimengImportsModule } from '../../../../shared/imports/primengImports.module';
import { NotesApiService } from '../../../../shared/services/apiServices/Demo/notes-api.service';

// Loaded into DynamicSideBarComponent through SidebarService.openSidebar({ component, inputs })
@Component({
  selector: 'app-notes-view',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule,
  ],
  templateUrl: './notes-view.component.html',
  styleUrl: './notes-view.component.scss'
})
export class NotesViewComponent {
  // DynamicSideBarComponent contract
  @Output() requestSidebarClose = new EventEmitter<boolean>();
  @Output() submitProcessDataToSidebar = new EventEmitter<any>();
  @Input() receivedDynamicSideBarData: any;

  note: any;

  constructor(
    private notesApiService: NotesApiService,
    private messageHelper: MessageHelperService,
    private utilityHelper: UtilityHelperService,
  ) { }

  ngOnInit() {
    const noteId = this.receivedDynamicSideBarData?.mainData?.noteId ?? 0;
    this.notesApiService.GetNotesById(noteId).subscribe((result) => {
      if (result.isSuccessful) {
        this.note = result.dataSet;
      } else {
        this.messageHelper.showErrorAlert(result.errorMessage);
      }
    })
  }

  statusName(status: number) {
    return this.utilityHelper.GetEnumName(CommonStatusEnum, status) ?? '-';
  }

  close() {
    this.submitProcessDataToSidebar.emit(this.note);
    this.requestSidebarClose.emit(true);
  }
}
