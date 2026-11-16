// Application menu. Same flat shape Biz360 receives as userPermissions.menuPermitted,
// so it can later come from an auth API without changing UserMenuService.
//   parentMenuId 0 → module (sidebar rail + dashboard tile); child → page in that module's menu
//   isAvailable false → shown locked
export const APP_MENU: any[] = [
  // Reference module (Demo / Notes)
  { menuId: 1, parentMenuId: 0, menuName: 'Demo', menuIcon: 'pi pi-box', routeUrlNg: '/demo', indexBy: 1, isAvailable: true },
  { menuId: 11, parentMenuId: 1, menuName: 'Notes', menuIcon: 'pi pi-file-edit', routeUrlNg: '/demo/notes', indexBy: 1, isAvailable: true },
];
