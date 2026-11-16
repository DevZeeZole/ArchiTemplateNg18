import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';  // If n
import { CommonModule, DatePipe, DecimalPipe, HashLocationStrategy, LocationStrategy } from '@angular/common';
import { MessageHelperService } from '../helpers/message-helper.service';
import { PopupHelperService } from '../helpers/popup-helper.service';
import { UtilityHelperService } from '../helpers/utility-helper.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@NgModule({
    imports: [
      CommonModule,    
      FormsModule, 
      ReactiveFormsModule
    ],
    exports: [
      CommonModule,    
      RouterModule,
      FormsModule, 
      ReactiveFormsModule
    ],
    providers: [
        ConfirmationService,
        MessageService, 
        { provide: LocationStrategy, useClass: HashLocationStrategy },
        UtilityHelperService,
        PopupHelperService,
        DatePipe,
        DecimalPipe,
    ]  
  })
  export class CommonImportsModule {}