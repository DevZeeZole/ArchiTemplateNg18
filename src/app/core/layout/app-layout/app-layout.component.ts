import { Component } from '@angular/core';
import { CommonImportsModule } from '../../../shared/imports/commonImports.module';
import { PrimengImportsModule } from '../../../shared/imports/primengImports.module';
import { TopbarComponent } from './topbar/topbar.component';
import { SidebarComponent } from './sidebar/sidebar.component';

// Shell for every signed-in route: module rail (left) + topbar + routed page
@Component({
  selector: 'app-app-layout',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule,
    TopbarComponent,
    SidebarComponent
  ],
  templateUrl: './app-layout.component.html',
  styleUrl: './app-layout.component.scss'
})
export class AppLayoutComponent { }
