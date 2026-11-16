import { Injectable } from '@angular/core';
import { Confirmation, ConfirmationService, MessageService } from 'primeng/api';
import { NgxSpinnerService } from "ngx-spinner";
import { DynamicDialogHelperService } from './dynamic-dialog-helper.service';
import { ConfirmDialogWrapperComponent } from '../components/confirm-dialog-wrapper/confirm-dialog-wrapper.component';

@Injectable({
  providedIn: 'root'
})
export class MessageHelperService {
  loadingText: string = "";
  store:any =""
  constructor(
    private spinner: NgxSpinnerService,
    private messageService: MessageService,
    private dynamicDialogService: DynamicDialogHelperService
  ) { }

  ShowLoading() {
    this.spinner.show();
  }

  DismissLoading() {
    this.spinner.hide();
  }

  ConfirmPopUp(confirmConfig: Confirmation, callback: Function) {
    this.dynamicDialogService.openConfirmDialog(
      {
        message: confirmConfig.message,
        header: confirmConfig.header,
        icon: confirmConfig.icon,
      },
      () => callback(true),  // Accept callback
      () => callback(false)  // Reject callback
    );
  } 

  showSuccessAlert(msg: string) {
    this.showAlert("success", "Success", msg); 
  }

  showErrorAlert(msg: string) {
    this.showAlert("error", "Error", msg);
  }

  showInfoAlert(msg: string) {
    this.showAlert("info", "Information", msg);
  }

  showWarnAlert(msg: string) {
    this.showAlert("warn", "Warning", msg);
  }


  private showAlert(type: ("success" | "info" | "warn" | "error"), summary: ("Success" | "Information" | "Warning" | "Error"), msg: string) {
      this.messageService.add({ severity: type, summary: summary, detail: msg });
  }

  // saveStore(data:any){
  //   this.store = data;
  // }

  // retrieveStore(){
  //   return this.store 
  // }
}