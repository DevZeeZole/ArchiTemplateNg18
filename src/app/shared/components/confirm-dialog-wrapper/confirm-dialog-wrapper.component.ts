import { Component, Input, Inject, InjectionToken } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CommonImportsModule } from '../../imports/commonImports.module';
import { PrimengImportsModule } from '../../imports/primengImports.module';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { DataAccessService } from '../../services/apiServices/data-access.service';

type ToastKind = 'success' | 'error' | 'warning' | 'info';

@Component({
  selector: 'app-confirm-dialog-wrapper',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule, 
    NgxSpinnerModule
  ],
  template: `
    <ngx-spinner 
      bdColor="rgba(0, 0, 0, 0.4)" 
      size="medium" 
      color="#fff" 
      type="ball-clip-rotate-pulse" 
      [fullScreen]="true">
      <p style="color: white">Loading...</p>
    </ngx-spinner>

    <p-confirmDialog 
      [visible]="isVisible" 
      (accept)="onAccept()" 
      (reject)="onReject()"
      [message]="message"
      [header]="header"
      [icon]="icon">
    </p-confirmDialog>
    <!-- ERP toast — same card as the POS terminal (centred, tone edge, icon tile, title, progress bar) -->
    <p-toast position="center" [life]="toastLife" styleClass="erp-toast" [preventOpenDuplicates]="true">
      <ng-template #headless let-message let-closeFn="closeFn">
        <div class="erp-toast-card" [attr.data-kind]="toastKind(message.severity)"
             [attr.role]="toastKind(message.severity) === 'error' ? 'alert' : 'status'">
          <span class="erp-toast-icon" aria-hidden="true">
            @switch (toastKind(message.severity)) {
              @case ('success') { <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg> }
              @case ('error') { <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg> }
              @case ('warning') { <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9 16H3z"/><path d="M12 10v4"/><path d="M12 17.2v.3"/></svg> }
              @default { <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><path d="M12 7.6v.3"/></svg> }
            }
          </span>
          <span class="erp-toast-text">
            <span class="erp-toast-title">{{ toastTitles[toastKind(message.severity)] }}</span>
            <span class="erp-toast-message">{{ message.detail || message.summary }}</span>
          </span>
          <button type="button" class="erp-toast-close" aria-label="Dismiss" (click)="closeFn($event)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          @if (!message.sticky) {
            <span class="erp-toast-bar" [style.animation-duration.ms]="message.life || toastLife"></span>
          }
        </div>
      </ng-template>
    </p-toast>
  `,
  styleUrl: './confirm-dialog-wrapper.component.scss'
})
export class ConfirmDialogWrapperComponent {
  @Input() message: string = '';
  @Input() header: string = '';
  @Input() icon: string = 'pi pi-exclamation-triangle';
  isVisible: boolean = false;

  // Toast — POS terminal pattern (2.8 s, fixed title per kind)
  readonly toastLife = 2800;
  readonly toastTitles: Record<ToastKind, string> = { success: 'SUCCESS', error: 'ERROR', warning: 'WARNING', info: 'NOTICE' };
  toastKind(severity?: string): ToastKind {
    if (severity === 'success' || severity === 'error') return severity;
    if (severity === 'warn' || severity === 'warning') return 'warning';
    return 'info';
  }

  acceptCallback: Function = () => {};
  rejectCallback: Function = () => {};

  constructor(
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private spinner: NgxSpinnerService,
    private dataAccess: DataAccessService
  ) {}

  showSpinner() {
    this.spinner.show();
  }

  hideSpinner() {
    this.spinner.hide();
  }

  ngOnInit() {
    this.dataAccess.Request.subscribe((count) => {
      if (count > 0) {
        this.spinner.show();
      } else {
        this.spinner.hide();
      }
    });
  }

  open(confirmConfig: { message: string, header: string, icon: string }, acceptCallback: Function, rejectCallback: Function) {
    this.message = confirmConfig.message;
    this.header = confirmConfig.header;
    this.icon = confirmConfig.icon;
    this.acceptCallback = acceptCallback;
    this.rejectCallback = rejectCallback;
    this.isVisible = true;
  }

  onAccept() {
    this.acceptCallback();
    this.isVisible = false;
  }

  onReject() {
    this.rejectCallback();
    this.isVisible = false;
  }

  // demShowWarnAlert(msg: string) {
  //   this.demShowAlert("warn", "Warning", msg);
  // }

  // private demShowAlert(type: ("success" | "info" | "warn" | "error"), summary: ("Success" | "Information" | "Warning" | "Error"), msg: string) {
  //   this.messageService.add({ severity: type, summary: summary, detail: msg  , life: 10});
  // }

  showConfirmDialog(config: {
    message: string,
    header: string,
    icon: string,
    accept: () => void,
    reject: () => void
  }) {
    this.confirmationService.confirm({
      message: config.message,
      header: config.header,
      icon: config.icon,
      accept: () => config.accept(),
      reject: () => config.reject()
    });
  }
}
