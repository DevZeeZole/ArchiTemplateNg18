import { Route } from '@angular/router';
import { NotesComponent } from './notes/notes.component';

export const demoRoutes: Route[] = [
  { path: '', redirectTo: 'notes', pathMatch: 'full' },
  { path: 'notes', component: NotesComponent },
];
