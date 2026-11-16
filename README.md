# ZeeZoleAI Frontend

Angular 18 + PrimeNG 18 front end for the ZeeZole Private AI chat POC. Built from `TemplateNg18Standalone` with the
Biz360 architecture: **Component → `<X>ApiService` → `DataAccessService` → `ResourceService` (URLs) → ApiServer**.

Current state (Stage 1 + 1B — Project Foundation and Network Security): layout shell (sidebar rail, topbar, dashboard)
and API payload encryption. The only feature module is the **Demo / Notes** reference (`features/demo/`, menu "Demo"),
which every new module copies. No login or route guard yet. Login and the guard arrive in Stage 2,
the chat feature in Stage 7 (see `../Documentation/`). On load the dashboard calls `api/v1/system/version` and shows the backend name and version.

---

## Quick start

```bash
# 1. API (from ../ArchiTemplateNet10/ApiServer, after setting User Secrets — see ../ArchiTemplateNet10/README.md)
dotnet run --launch-profile http        # http://localhost:1313/swagger

# 2. UI (from this folder)
npm ci                                  # exact versions from package-lock.json
npm start                               # http://localhost:4200
```

| Command | What it does |
|---|---|
| `npm start` | Dev server on port 4200 |
| `npx ng build --configuration development` | Fast build check |
| `npm run build` | Production build into `dist/archi-template-ng18` |

## Environments

| File | `apiUrl` | Notes |
|---|---|---|
| `environment.ts` | `http://localhost:1313/api/v1` | `http://localhost:4200` and `http://localhost:2200` are in the API's Development `Cors:AllowedOrigins` |
| `environment.prod.ts` | `/api/v1` | Same-origin deployment (reverse proxy routes `/api` to ApiServer). For a separate API origin, set the full URL and add the UI origin to the API's `Cors:AllowedOrigins` |

## Payload encryption (`src/assets/config/app-base-config.json`)

```json
{
  "payloadKey": "jqmLUp5Lbi4ucNdne6uqoQGBlONCEAS64V0rDY/BLtY=",
  "useEncryptedRequest": true,
  "useEncryptedResponse": true
}
```

- Must hold the **same** key and flags as the backend `appsettings.json` `NetworkSecurity` section.
- Read once at startup (`AppBaseConfigService`, `APP_INITIALIZER`). It is a plain file in the deployed site
  (`dist/archi-template-ng18/browser/assets/config/`), so it can be changed on the server without a rebuild; users refresh the page.
- Missing or invalid file → the app shows "Application configuration error" and makes no API calls.
- `payload-encryption.interceptor.ts` encrypts request bodies and decrypts responses for every API call. Requires HTTPS
  in production (the browser's WebCrypto only works over HTTPS or on `localhost`).
- Design and key rotation: `../Documentation/NetworkSecurity.md`.

---

## Project layout

```
src/
├── environments/                    apiUrl per environment
├── assets/custom_style/             global tokens and overrides (--erp-* colours, PrimeNG helpers)
└── app/
    ├── app.config.ts                PrimeNG (Aura), HttpClient, DialogService, MessageService, ...
    ├── app.routes.ts                dashboard + one lazy entry per module (demo)
    ├── core/
    │   ├── menu/app-menu.ts         static menu (Demo / Notes)
    │   └── layout/                  app-layout (sidebar rail + topbar), app-dashboard (module tiles)
    └── shared/
        ├── helpers/                 see "Helper classes"
        ├── imports/                 CommonImportsModule, PrimengImportsModule (import both in every component)
        ├── components/              ConfirmDialogWrapper (toast + confirm + spinner), DynamicSideBar
        ├── services/apiServices/    DataAccessService, ResourceService, <Module>/<x>-api.service.ts
        ├── services/commonServices/ SidebarService, UserMenuService
        ├── services/network/        AppBaseConfigService, PayloadCipherService, payload-crypto.ts, payload-encryption.interceptor.ts
        ├── enums/                   CommonStatusEnum, ApiErrorCodeEnum (mirror the backend)
        └── styles/                  _list-page.scss (lp-*), _dialog-form.scss (dg-*)
```

## API calls

- `DataAccessService.GET/POST/PUT/DELETE` send `Authorization: <DataHelperService.JwtToken>`; `_POST/_DELETE` are for tokenless routes.
- Request bodies are the plain DTO; the payload interceptor encrypts them and decrypts the response before `DataAccessService` sees it.
- Responses are mapped to `AppResponse { isSuccessful, dataSet, errorCode, message, errorMessage, httpStatus }`. HTTP is always 200; check `isSuccessful` / `errorCode` (`200` success, `500` validation, `3000` repository, `4000` unknown, `401` token — `ApiErrorCodeEnum`).
  Exceptions: `400` = payload refused by the API (HTTP 400), `0` = raised in the browser by the payload interceptor (configuration error, unreadable or mismatched response).
- `DataAccessService` counts in-flight requests; `ConfirmDialogWrapperComponent` shows a full-screen spinner while the count is above 0. Pass `spinner = false` to skip it.
- The API puts its success text in `errorMessage`. Show `result.errorMessage || result.message`.

## Helper classes

| Helper | Use it for |
|---|---|
| `CommonFormHelper` (`FV = new CommonFormHelper()`) | Reactive form wrapper: `validateControllers("a,b")`, `getValue`, `setValue`, `getError`, `disableField`, `reset`, `focus` |
| `DataHelperService` | Session in `localStorage` (`JwtToken`, `UserDetails`, `UserPermission`, `UserPermittedLocations`; getters return `null` when absent), `setUserData`, `clearLoginData`, `fieldMaxLength` |
| `MessageHelperService` | `showSuccessAlert / showErrorAlert / showInfoAlert / showWarnAlert`, `ConfirmPopUp(config, callback)`, `ShowLoading / DismissLoading` |
| `PopupHelperService` | `OpenModel(Component, { header, data, width })` → `Observable` of the close value |
| `SidebarService` + `DynamicSideBarComponent` | `openSidebar({ component, inputs, width, header })` |
| `UtilityHelperService` | `find` / `filter`, `jsonCopy`, `GetEnumName`, `toPascalCase`, date helpers |
| `list-filter-helper.ts` | `initials(name)`, quick date ranges |
| `DynamicDialogHelperService` | Creates the global `ConfirmDialogWrapperComponent` once (called in `AppComponent`) |

## Menus

`APP_MENU` (`core/menu/app-menu.ts`) is a flat list `{ menuId, parentMenuId, menuName, menuIcon, routeUrlNg, indexBy, isAvailable }`.
`parentMenuId: 0` rows are modules (sidebar rail + dashboard tiles); child rows are pages. `UserMenuService` builds the tree.
