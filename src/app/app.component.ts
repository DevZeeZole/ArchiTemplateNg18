import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgxSpinnerModule } from 'ngx-spinner';
import { ConfirmDialogWrapperComponent } from './shared/components/confirm-dialog-wrapper/confirm-dialog-wrapper.component';
import { DynamicSideBarComponent } from './shared/components/dynamic-side-bar/dynamic-side-bar.component';
import { DynamicDialogHelperService } from './shared/helpers/dynamic-dialog-helper.service';
import { CommonImportsModule } from './shared/imports/commonImports.module';
import { PrimengImportsModule } from './shared/imports/primengImports.module';
import { AppBaseConfigService } from './shared/services/network/app-base-config.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    DynamicSideBarComponent,
    CommonImportsModule,
    PrimengImportsModule,
    NgxSpinnerModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  // Set when assets/config/app-base-config.json is missing or invalid (loaded by APP_INITIALIZER).
  configError: string;

  constructor(
    private dialogHelper: DynamicDialogHelperService,
    appBaseConfig: AppBaseConfigService,
  ) {
    this.configError = appBaseConfig.isValid ? '' : appBaseConfig.errorMessage;
  }

  ngOnInit() {
    // ConfirmDialogWrapperComponent hosts the toast, confirm dialog and the API spinner
    this.dialogHelper.ensureWrapperCreated();
  }
}
