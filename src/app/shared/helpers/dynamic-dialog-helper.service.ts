import { Injectable, ComponentFactoryResolver, Injector, ApplicationRef, Type, ComponentRef } from '@angular/core';
// import { ConfirmDialogWrapperComponent } from './confirm-dialog-wrapper.component';
import { CommonModule } from '@angular/common';
import { ConfirmDialogWrapperComponent } from '../components/confirm-dialog-wrapper/confirm-dialog-wrapper.component';

@Injectable({
  providedIn: 'root'
})
export class DynamicDialogHelperService {

 private wrapperRef?: ComponentRef<ConfirmDialogWrapperComponent>;

  constructor(
    private componentFactoryResolver: ComponentFactoryResolver,
    private appRef: ApplicationRef,
    private injector: Injector
  ) {}

  ensureWrapperCreated() {
    if (!this.wrapperRef) {
      this.wrapperRef = this.createComponent(ConfirmDialogWrapperComponent);
    }
  }

  openConfirmDialog(
  confirmConfig: { message: any, header: any, icon: any },
  acceptCallback: Function,
  rejectCallback: Function
) {
  this.ensureWrapperCreated();
  this.wrapperRef!.instance.showConfirmDialog({
    message: confirmConfig.message,
    header: confirmConfig.header,
    icon: confirmConfig.icon,
    accept: () => acceptCallback(),
    reject: () => rejectCallback()
  });
}

  private createComponent(component: Type<any>) {
    const componentRef = this.componentFactoryResolver
      .resolveComponentFactory(component)
      .create(this.injector);

    this.appRef.attachView(componentRef.hostView);
    document.body.appendChild(componentRef.location.nativeElement);

    return componentRef;
  }

  showSpinner() {
  this.ensureWrapperCreated();
  this.wrapperRef!.instance.showSpinner();
  }

  hideSpinner() {
    this.ensureWrapperCreated();
    this.wrapperRef!.instance.hideSpinner();
  }
}