# Notes UI Reference (Demo module)

The Notes screens are the **reference implementation** for new features (see `CLAUDE.md`).

- **Route:** `/demo/notes` (menu: Demo → Notes)
- **API:** `/api/v1/demo/notes` — see `../ArchiTemplateNet10/docs/apiGuides/Demo/NotesApiGuide.md`
- **API service:** `shared/services/apiServices/Demo/notes-api.service.ts` (`NotesApiService`)
- **URLs:** `ResourceService.demoModule.notes`

## Files

| File | Role |
|---|---|
| `features/demo/demo.routing.ts` | `''` → `notes`, `notes` → `NotesComponent` |
| `features/demo/notes/notes.component.*` | List page (`lp-*`): search, sortable table, view / edit / delete actions |
| `features/demo/notes/notes-form/notes-form.component.*` | Create / edit popup (`dg-*`), `CommonFormHelper` |
| `features/demo/notes/notes-view/notes-view.component.*` | Read-only side panel loaded by `DynamicSideBarComponent` |

## API calls

| Screen action | Service method | HTTP | Body / URL |
|---|---|---|---|
| Open list, after save/delete | `GetAllNotes()` | `GET get-all-notes` | – |
| Edit popup opens, side panel opens | `GetNotesById(noteId)` | `GET get-notes-by-id/{noteId}` | – |
| Save (noteId = 0) | `CreateNotes(body)` | `POST create-notes` | `{ noteId: 0, noteDetails, noteDescription }` (encrypted by the interceptor) |
| Update (noteId > 0) | `UpdateNotes(body)` | `PUT update-notes` | `{ noteId, noteDetails, noteDescription }` |
| Delete (after confirm) | `DeleteNotes(body)` | `DELETE delete-notes` | `{ noteId }` |

## Form fields

| Control | Label | Validators | Max length | API field |
|---|---|---|---|---|
| `noteDetails` | Note Details * | `required`, `maxLength` | `fieldMaxLength.shortDescription` (50) | `noteDetails` |
| `noteDescription` | Description | `maxLength` | `fieldMaxLength.shortDescription` (50) | `noteDescription` (defaults to `""`) |

Max lengths match `NotesConfiguration.cs` (`HasMaxLength(50)`).

## Behaviour

- The popup is opened with `PopupHelperService.OpenModel(NotesFormComponent, { header: 'MANAGE NOTE', data: noteId })`. `data = 0` means create.
- A successful save shows the API's `errorMessage` ("Success, Note created successfully!") as a success toast and closes with `'complete'`. The list then reloads.
- Clicking a note name or the eye icon opens `NotesViewComponent` in the side panel with `inputs.mainData.noteId`.
- Delete asks for confirmation (`MessageHelperService.ConfirmPopUp`). Cancelling shows "Operation canceled!".
- Any `isSuccessful: false` response shows `errorMessage` as an error toast.
