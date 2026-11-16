import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { UtilityHelperService } from '../../../../shared/helpers/utility-helper.service';
import { CommonImportsModule } from '../../../../shared/imports/commonImports.module';
import { PrimengImportsModule } from '../../../../shared/imports/primengImports.module';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule,
  ],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
})
export class TopbarComponent {
  home: MenuItem = { icon: 'pi pi-home', routerLink: '/dashboard' };
  breadCrumbList: MenuItem[] = [];

  constructor(
    private utilityHelper: UtilityHelperService,
    private router: Router,
  ) {
    this.createBreadCrumList(router.url);
    router.events.subscribe((val) => {
      val instanceof NavigationEnd && this.createBreadCrumList(val.urlAfterRedirects);
    });
  }

  createBreadCrumList(url: string) {
    // query params (e.g. ?groupId=5) are page context, not breadcrumb levels
    let urls = url.split('?')[0].split('/');
    let temArry: any = [];
    let temPath = '';
    urls.shift();
    urls.filter(Boolean).map((e) => {
      temPath = temPath + '/' + e;
      temArry.push({
        label: this.utilityHelper.toPascalCase(e).replace(/-/g, ' '),
        routerLink: temPath,
      });
    });
    this.breadCrumbList = temArry;
  }
}
