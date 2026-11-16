import { DatePipe } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { APP_INITIALIZER, ApplicationConfig, importProvidersFrom, provideZoneChangeDetection } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';
import Aura from '@primeng/themes/aura';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ToastModule } from 'primeng/toast';
import { routes } from './app.routes';
import { PopupHelperService } from './shared/helpers/popup-helper.service';
import { AppBaseConfigService } from './shared/services/network/app-base-config.service';
import { payloadEncryptionInterceptor } from './shared/services/network/payload-encryption.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: 'none'
        }
      },
      ripple: true
    }),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // Payload encryption for every API call (Documentation/NetworkSecurity.md).
    provideHttpClient(withInterceptors([payloadEncryptionInterceptor])),
    // Reads assets/config/app-base-config.json (payload key + encryption flags) before the first API call.
    {
      provide: APP_INITIALIZER,
      multi: true,
      deps: [AppBaseConfigService],
      useFactory: (appBaseConfig: AppBaseConfigService) => () => appBaseConfig.load(),
    },
    importProvidersFrom(ToastModule, ConfirmDialogModule),
    DialogService,
    PopupHelperService,
    DynamicDialogRef,
    DynamicDialogConfig,
    ConfirmationService,
    DatePipe,
    MessageService,
  ]
};
