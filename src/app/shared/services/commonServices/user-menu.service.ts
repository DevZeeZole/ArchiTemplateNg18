import { Injectable } from '@angular/core';
import { APP_MENU } from '../../../core/menu/app-menu';

@Injectable({
  providedIn: 'root'
})
export class UserMenuService {

  selectedMenuNode: any;
  moduleMenu: any;
  DynamicUserFeatures: any[] = [];
  DynamicUserMenus: any[] = [];
  DynamicModuleMenu: any[] = [];
  primeMenuItems:any;
  
  constructor(
  ) { this.initDynamicUserMenu()}

  // fresh copy each call (the tree builder below mutates the rows)
  private get menuSource(): any[] {
    return JSON.parse(JSON.stringify(APP_MENU));
  }

  initDynamicUserMenu(){
    this.userPermittedModules()
    this.arrangeUserMenusByFeatures();
  }

  userPermittedModules(){
    let storePermittedFeatures:any = this.menuSource.filter(
      (x:any)=>x.parentMenuId == 0)

      this.DynamicUserFeatures = storePermittedFeatures;
  }

  arrangeUserMenusByFeatures() {
    const rawMenus = this.menuSource;
  
    // Step 1: Create a map of menuId to menu item
    const menuMap = new Map<number, any>();
    rawMenus.forEach((menu: any) => {
      menu.children = [];
      menuMap.set(menu.menuId, menu);
    });
  
    // Step 2: Build the hierarchy
    const rootMenus: any[] = [];
  
    rawMenus.forEach((menu: any) => {
      if (menu.parentMenuId === 0) {
        rootMenus.push(menu); // Top level
      } else {
        const parent = menuMap.get(menu.parentMenuId);
        if (parent) {
          parent.children.push(menu); // Nest as child
        }
      }
    });
    
    // this.sortMenusRecursively(rootMenus);

    this.DynamicUserMenus = rootMenus;
    this.primeMenuItems = this.convertToPrimeMenuFormat(this.DynamicUserMenus);
  }
 
  convertToPrimeMenuFormat(menus: any[]): any[] {
    return menus
      .sort((a: any, b: any) => a.indexBy - b.indexBy) // Sort current level
      .map(menu => {
        const menuItem: any = {
          menuId: menu.menuId,
          indexBy: menu.indexBy,
          label: menu.menuName,
          icon: menu.menuIcon,
          routerLink: menu.routeUrlNg,
          isAvailable: menu.isAvailable,
          disabled: menu.isAvailable === false
        };
  
        if (menu.children && menu.children.length > 0) {
          menuItem.items = this.convertToPrimeMenuFormat(menu.children);
          delete menuItem.routerLink; 
        }
  
        return menuItem;
      });
  }

  activeFeatureMenuSelection(featureId: any) {
  const featureMenu = this.primeMenuItems.find((x: any) => x.menuId == featureId);

  if (featureMenu?.items) {
    this.sortMenusRecursively(featureMenu.items); // ✅ Sort all children recursively
    this.DynamicModuleMenu = featureMenu.items;
  } else {
    this.DynamicModuleMenu = [];
  }

  return this.DynamicModuleMenu;
}

  sortMenusRecursively(menus: any[]): void {
    menus.sort((a: any, b: any) => a.indexBy - b.indexBy);
    menus.forEach(menu => {
      if (menu.items && menu.items.length > 0) {
        this.sortMenusRecursively(menu.items);
      }
    });
}
}
