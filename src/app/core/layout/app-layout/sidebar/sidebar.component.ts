import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ContextMenu } from 'primeng/contextmenu';
import { CommonImportsModule } from '../../../../shared/imports/commonImports.module';
import { PrimengImportsModule } from '../../../../shared/imports/primengImports.module';
import { UserMenuService } from '../../../../shared/services/commonServices/user-menu.service';

// Module rail: one entry per permitted module (parentMenuId 0); clicking opens that module's pages in a context menu
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  featureMenus: any[] = [];
  featureMenuItems: any[] = [];
  activeItem: any;

  @ViewChild('cm') cm!: ContextMenu;

  constructor(
    private router: Router,
    private userMenuService: UserMenuService,
  ) {
    let store: any = this.userMenuService.DynamicUserFeatures;
    store.sort((a: any, b: any) => a.indexBy - b.indexBy);
    store.forEach((x: any) => {
      x.id = x.menuName;
      x.label = x?.menuName;
      x.title = x?.menuName.toUpperCase();
      x.icon = x?.menuIcon;
      x.routerLink = x?.routeUrlNg;
    });
    this.featureMenus = store;
  }

  isActive(route: string): boolean {
    return !!route && this.router.url.startsWith(route);
  }

  goToDashboard() {
    this.router.navigateByUrl('/dashboard');
  }

  onContextMenu(event: any, feature: any) {
    if (feature.isAvailable === false) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    this.featureMenuItems = this.userMenuService.activeFeatureMenuSelection(feature.menuId);
    this.activeItem = feature;
    this.cm.target = event.currentTarget;
    this.cm.show(event);
  }

  onMenuItemClick(event: Event, item: any): void {
    if (item.isAvailable === false || item.disabled) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onHide() {
    this.activeItem = null;
  }
}
