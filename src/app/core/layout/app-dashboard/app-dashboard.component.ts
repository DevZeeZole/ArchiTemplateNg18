import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { CommonImportsModule } from '../../../shared/imports/commonImports.module';
import { PrimengImportsModule } from '../../../shared/imports/primengImports.module';
import { SystemApiService } from '../../../shared/services/apiServices/System/system-api.service';
import { UserMenuService } from '../../../shared/services/commonServices/user-menu.service';

@Component({
  selector: 'app-app-dashboard',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule,
  ],
  templateUrl: './app-dashboard.component.html',
  styleUrl: './app-dashboard.component.scss'
})
export class AppDashboardComponent {
  modules: any[] = [];

  // Initial backend check: api/v1/system/version confirms the API is reachable and reports its version.
  backendState: 'running' | 'ok' | 'failed' = 'running';
  backendMessage = 'Connecting to the backend...';

  constructor(
    private router: Router,
    private userMenuService: UserMenuService,
    private systemApi: SystemApiService,
  ) { }

  ngOnInit() {
    // module tiles = top-level menus from APP_MENU; each opens its first page
    this.modules = this.userMenuService.primeMenuItems ?? [];

    this.checkBackend();
  }

  openModule(module: any) {
    if (module.disabled) return;
    const firstPage = module.items?.find((x: any) => !x.disabled);
    this.router.navigateByUrl(firstPage?.routerLink ?? module.routerLink);
  }

  private checkBackend() {
    this.systemApi.GetVersion(environment.appVersion).subscribe((result) => {
      const info = result.dataSet;
      if (result.isSuccessful && info?.version) {
        this.backendState = 'ok';
        this.backendMessage = `Backend connected: ${info.application} v${info.version} (${info.environment}). Web app v${environment.appVersion}.`;
      } else {
        this.backendState = 'failed';
        this.backendMessage = `Backend not reachable: ${result.errorMessage || result.message || 'no response from the API'}`;
      }
    });
  }
}
