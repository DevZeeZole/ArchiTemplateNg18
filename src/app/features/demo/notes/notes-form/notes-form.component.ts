import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CommonFormHelper } from '../../../../shared/helpers/common-form-helper';
import { DataHelperService } from '../../../../shared/helpers/data-helper.service';
import { MessageHelperService } from '../../../../shared/helpers/message-helper.service';
import { CommonImportsModule } from '../../../../shared/imports/commonImports.module';
import { PrimengImportsModule } from '../../../../shared/imports/primengImports.module';
import { NotesApiService } from '../../../../shared/services/apiServices/Demo/notes-api.service';

// Opened through PopupHelperService.OpenModel(NotesFormComponent, { data: noteId }) — 0 = create
@Component({
  selector: 'app-notes-form',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule,
  ],
  templateUrl: './notes-form.component.html',
  styleUrl: './notes-form.component.scss'
})
export class NotesFormComponent {
  FV = new CommonFormHelper();
  noteId = 0;
  fieldMaxLength: any;

  constructor(
    private formBuilder: FormBuilder,
    private notesApiService: NotesApiService,
    private dynamicDialogRef: DynamicDialogRef,
    private dynamicDialogConfig: DynamicDialogConfig,
    private dataHelper: DataHelperService,
    private messageHelper: MessageHelperService,
  ) {
    this.fieldMaxLength = this.dataHelper.fieldMaxLength;
    this.createForm();
  }

  ngOnInit(): void {
    this.noteId = Number(this.dynamicDialogConfig.data) || 0;
    if (this.noteId > 0) {
      this.InitNotesForm();
    }
  }

  // max lengths follow NotesConfiguration.cs (HasMaxLength(50))
  createForm() {
    this.FV.formGroup = this.formBuilder.group({
      noteDetails: ['', [Validators.required, Validators.maxLength(this.fieldMaxLength.shortDescription)]],
      noteDescription: ['', Validators.maxLength(this.fieldMaxLength.shortDescription)],
    });
  }

  InitNotesForm() {
    this.notesApiService.GetNotesById(this.noteId).subscribe((result) => {
      if (result.isSuccessful) {
        this.FV.setValue('noteDetails', result.dataSet.noteDetails);
        this.FV.setValue('noteDescription', result.dataSet.noteDescription);
      } else {
        this.messageHelper.showErrorAlert(result.errorMessage);
      }
    })
  }

  onClickCreateOrUpdateNotes() {
    if (this.FV.validateControllers("noteDetails,noteDescription")) {
      return;
    }

    let noteDetails = (this.FV.getValue('noteDetails') || '').trim();
    let noteDescription = (this.FV.getValue('noteDescription') || '').trim();

    // Plain DTO body (NotesPatchDto); the payload encryption interceptor encrypts it.
    let requestBody = {
      noteId: this.noteId,
      noteDetails: noteDetails,
      noteDescription: noteDescription
    }

    const request = this.noteId > 0
      ? this.notesApiService.UpdateNotes(requestBody)
      : this.notesApiService.CreateNotes(requestBody);

    request.subscribe((result) => {
      if (result.isSuccessful) {
        this.messageHelper.showSuccessAlert(result.errorMessage || result.message || 'Note saved successfully!');
        this.dynamicDialogRef.close('complete');
      } else {
        this.messageHelper.showErrorAlert(result.errorMessage || result.message);
      }
    })
  }
}
