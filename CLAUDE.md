# ZeeZoleAI Frontend — Development Rules

Architecture overview and setup: see [README.md](README.md). API counterpart: `../Backend` (its `CLAUDE.md` and `docs/apiGuides/`).
Stage history and decisions: `../Documentation/`.

**Reference implementation.** The **Demo / Notes** feature in this project is the working reference for every new
screen: `src/app/features/demo/` (`demo.routing.ts`, `notes.component`, `notes-form`, `notes-view`),
`shared/services/apiServices/Demo/notes-api.service.ts`, documented in `docs/uiGuides/Demo/NotesUiGuide.md`.
The original template `E:\POC\Other\ai\TemplateNg18Standalone` stays read-only; never modify it.

**Current state.** There is no login or route guard yet (Stage 2 adds them). Until then, omit
`canActivate`/`canActivateChild` in step 8. The only HTTP interceptor is the payload encryption interceptor (below).

## Rule: documentation format

- All project documentation and development rules are written in **Markdown (`.md`)** and kept in the repo.
- Front-end rules live in this file. Feature guides live in `docs/uiGuides/<Module>/`.

## Commands

```bash
npm ci                                      # exact versions from package-lock.json
npm start                                   # http://localhost:4200 (API: http://localhost:1313)
npx ng build --configuration development    # quick compile check
npm run build                               # production build
```

API base URL: `environment.apiUrl` (`http://localhost:1313/api/v1`).

## Rule: network security (API payload encryption)

Full design: `../Documentation/NetworkSecurity.md`.

- `shared/services/network/payload-encryption.interceptor.ts` encrypts every JSON request body to the API
  (`{"request":"..."}`, header `X-Payload-Enc: 1`) and decrypts every `{"response":"..."}`. ApiServices, `DataAccessService`
  and components only ever handle plain objects. Never encrypt or decrypt in a component or ApiService.
- Key and flags: `src/assets/config/app-base-config.json` → `payloadKey`, `useEncryptedRequest`, `useEncryptedResponse`, loaded once
  at startup by `AppBaseConfigService`. They must equal the backend `appsettings.json` `NetworkSecurity` section. The file is
  served as a plain asset, so it can be changed on the server without a rebuild (users refresh the page).
- If the file is missing or invalid, `AppComponent` shows a configuration error and the interceptor makes no API calls.
- Code that calls the API with `fetch` (not `HttpClient`, e.g. the Stage 7 chat stream) uses `PayloadCipherService` directly.
- Never put sensitive data in URLs or query strings (they are not encrypted); send it in a POST body.

## Rule: new API given for front-end development

When an API is finished in ../Backend (it has `docs/apiGuides/<Module>/<X>ApiGuide.md`), build the screen by following **every step below in order**. Copy the existing pattern (reference: **Demo / Notes** in this project, see top of this file). Do not skip steps.

Placeholders: `<X>` PascalCase entity, `<x>` camelCase, `<x-kebab>` kebab-case, `<Module>` module folder (PascalCase for services), `<module>` route segment / feature folder.

### API layer
1. In `shared/services/apiServices/resource.service.ts`:
   - add the module segment if new: `private <Module> = this.Host + '/<module>/';`
   - add `private <X> = this.<Module> + '<x-kebab>/';`
   - add the URLs under `<module>Module.<x>` using the **exact** route names from `ApplicationRoute.cs`:
   ```ts
   <x>: {
     create<X>: this.<X> + 'create-<x-kebab>',
     getAll<X>: this.<X> + 'get-all-<x-kebab>',
     get<X>ById: this.<X> + 'get-<x-kebab>-by-id/',   // id is appended as a route segment
     update<X>: this.<X> + 'update-<x-kebab>',
     delete<X>: this.<X> + 'delete-<x-kebab>',
   },
   ```
2. Create `shared/services/apiServices/<Module>/<x-kebab>-api.service.ts` (`<X>ApiService`, `providedIn: 'root'`). Inject `DataAccessService` and `ResourceService`. Add `Create<X>(body)` → `POST`, `GetAll<X>()` → `GET`, `Get<X>ById(id)` → `GET url + id`, `Update<X>(body)` → `PUT`, `Delete<X>(body)` → `DELETE` (body `{ <x>Id }`). Each method ends with `.pipe((result) => { return result })`.
3. Tokenless endpoints (only routes listed in the API's `PermittedRoutes`) use `_POST`. Everything else uses `GET/POST/PUT/DELETE`, which send `Authorization`.

### Screens
4. Create `features/<module>/<x-kebab>/<x-kebab>.component.{ts,html,scss}` — the **list page**:
   - `standalone: true`, `imports: [CommonImportsModule, PrimengImportsModule]`
   - template uses the `lp-*` layout (header → toolbar with search/reset → `p-table` card → empty state)
   - scss: `@use '<relative>/shared/styles/list-page';`
   - `load<X>s()` reads `result.dataSet`. On failure: `messageHelper.showErrorAlert(result.errorMessage || result.message)`
   - delete goes through `messageHelper.ConfirmPopUp(...)`, then `Delete<X>({ <x>Id })`, then reload
5. Create `features/<module>/<x-kebab>/<x-kebab>-form/` — the **popup form**:
   - `FV = new CommonFormHelper()`. Build it in `createForm()` called from the constructor. Use `fieldMaxLength` from `DataHelperService` and match the column lengths in `<X>Configuration.cs`
   - read the id from `DynamicDialogConfig.data` (0 = create). If id > 0, call `Init<X>Form()` → `FV.setValue(...)`
   - save: `if (this.FV.validateControllers("a,b")) return;` → plain DTO `{ <x>Id, field, ... }` → create or update → `showSuccessAlert(result.errorMessage || result.message)` → `dynamicDialogRef.close('complete')`
   - template uses the `dg-page` / `formgrid grid` / `field` / `dg-actions` layout, `class="required"` on mandatory labels, and a `char-counter` under text inputs
   - scss: `@use '<relative>/shared/styles/dialog-form';`
   - the list opens it with `popupHelper.OpenModel(<X>FormComponent, { header: 'MANAGE <X>', data: id, width: '50vw' })` and reloads on `'complete'`
6. *(only if needed)* Side panel (details, child lists): a component with `@Input() receivedDynamicSideBarData`, `@Output() requestSidebarClose`, `@Output() submitProcessDataToSidebar`, opened with `sidebarService.openSidebar({ component, inputs: { mainData: {...} }, width, header })`.

### Routing & menu
7. Add the route to `features/<module>/<module>.routing.ts` (create it if the module is new: `export const <module>Routes: Route[] = [...]`).
8. If the module is new, add to `app.routes.ts`:
   ```ts
   { path: '<module>', component: AppLayoutComponent, canActivate: [RouteGuardService], canActivateChild: [RouteGuardService],
     loadChildren: () => import('./features/<module>/<module>.routing').then((m) => m.<module>Routes) },
   ```
9. Add the menu rows to `core/menu/app-menu.ts` (`APP_MENU`). Module row: `parentMenuId: 0`, `menuName` = module name (kebab-cases to `<module>`). Page row: `parentMenuId` = module `menuId`, `routeUrlNg: '/<module>/<x-kebab>'`. Without a page row, the page has no menu entry (and, once the Stage 2 guard exists, the guard blocks the route).

### Enums
10. *(only if needed)* Put status or type enums in `shared/enums/<name>-enum.ts`. Their values must match the backend `Domain/Enum`.

### Verify & document
11. `npx ng build --configuration development` with no errors.
12. With the API running: `npm start` → menu → list → create → edit → (view) → delete. Check the toast text and that the list reloads.
13. Create `docs/uiGuides/<Module>/<X>UiGuide.md` (copy the `docs/uiGuides/Demo/NotesUiGuide.md` format).

## Code rules

- Every component is `standalone` and imports `CommonImportsModule` + `PrimengImportsModule`. Do not import single PrimeNG modules; add new ones to `PrimengImportsModule` (both `imports` and `exports`).
- Components never call `HttpClient` directly. Always go Component → `<X>ApiService` → `DataAccessService`.
- URLs are only defined in `ResourceService`.
- Read API results as `result.isSuccessful` / `result.dataSet` / `result.errorMessage` (`AppResponse`), never `result.data`.
- Request bodies are the plain DTO (no `{ request, requestData }` wrapper); the payload interceptor encrypts them. Field names are camelCase and match the backend `<X>PatchDto`.
- User feedback goes through `MessageHelperService` only (toast + confirm). No `alert()` or `confirm()`.
- Forms go through `CommonFormHelper` (`FV`). Do not create a separate `FormGroup` field.
- Popups go through `PopupHelperService.OpenModel`. Side panels go through `SidebarService.openSidebar`.
- Session data is read through `DataHelperService` getters, never from `localStorage` keys directly.
- Leave no `console.log` or `debugger` in committed code.
