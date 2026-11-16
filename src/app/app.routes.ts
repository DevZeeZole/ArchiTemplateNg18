import { Routes } from '@angular/router';
import { AppDashboardComponent } from './core/layout/app-dashboard/app-dashboard.component';
import { AppLayoutComponent } from './core/layout/app-layout/app-layout.component';

// Each module: AppLayoutComponent shell + lazy <module>.routing.ts (added per stage).
export const routes: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
    },
    {
        path: 'dashboard',
        component: AppLayoutComponent,
        children: [
            { path: '', component: AppDashboardComponent }
        ]
    },
    {
        // Reference module (Demo / Notes): the pattern every feature module copies.
        path: 'demo',
        component: AppLayoutComponent,
        loadChildren: () =>
            import('./features/demo/demo.routing').then((m) => m.demoRoutes),
    },
    {
        path: '**',
        redirectTo: 'dashboard',
    },
];
