import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  private componentDataSubject = new Subject<any>();
  private closeSidebarSubject = new Subject<any>();
  componentData$ = this.componentDataSubject.asObservable();
  closeSidebar$ = this.closeSidebarSubject.asObservable(); 

  constructor() { }
  
  openSidebar(data: any): Observable<any> {
    this.componentDataSubject.next(data);
    return this.closeSidebarSubject.asObservable();
  }

  closeSidebar(data: any) {
    this.closeSidebarSubject.next(data);
  }
  
}
