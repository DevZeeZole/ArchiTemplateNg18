import { Component, ComponentFactoryResolver, ComponentRef, ViewChild, ViewContainerRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { SidebarService } from '../../services/commonServices/sidebar.service';
import { CommonImportsModule } from '../../imports/commonImports.module';
import { PrimengImportsModule } from '../../imports/primengImports.module';

@Component({
  selector: 'app-dynamic-side-bar',
  standalone: true,
  imports: [
    CommonImportsModule,
    PrimengImportsModule, 
  ],
  templateUrl: './dynamic-side-bar.component.html',
  styleUrl: './dynamic-side-bar.component.scss'
})
export class DynamicSideBarComponent {
  @ViewChild('dynamicComponentContainer', { read: ViewContainerRef, static: false })
  container!: ViewContainerRef;

  private subscription!: Subscription;
  private componentRef!: ComponentRef<any>;

  visible = false;
  position = 'right';
  width = '100%';
  height = '100%';
  header = '';
  footer = 'Footer Section';
  shouldCenterVertically = false;
  defaultDynamicSideBarFormData:any[]=[];
  private pendingData: any;

  constructor(
    private sidebarService: SidebarService,
    private componentFactoryResolver: ComponentFactoryResolver
  ) { }

  ngOnInit() {
  this.subscription = this.sidebarService.componentData$.subscribe(data => {
    this.visible = true;
    this.pendingData = data;

    // First try requestAnimationFrame (good for Safari)
    requestAnimationFrame(() => {
      if (this.container) {
        this.loadComponent(this.pendingData);
        this.pendingData = null;
      } else {
        // Fallback: delay and check again (good for Chrome/Brave)
        setTimeout(() => {
          if (this.container) {
            this.loadComponent(this.pendingData);
            this.pendingData = null;
          } else {
            console.warn('Container not available after requestAnimationFrame and setTimeout.');
          }
        }, 50); // small delay to allow DOM to render
      }
    });
  });
}

 

  onBackdropClick(event: MouseEvent) {
    // Do nothing to prevent closing when clicking outside
    // (Optional) console.log('Backdrop clicked but ignored');
  }

  loadComponent(data: any) {
    
    // this.container.clear();
    if (this.container) {
      this.container.clear();
    } else {
      console.warn('ViewContainerRef not initialized yet.');
    }
    const componentFactory = this.componentFactoryResolver.resolveComponentFactory(data.component);
    this.componentRef = this.container.createComponent(componentFactory);
    //need this for get the get-inside the initial given data to loaded component!
    if (data.inputs) {
      this.componentRef.instance['receivedDynamicSideBarData'] = data.inputs;
    }
    if (data.width) {
      this.width = data.width;
    }
    if (data.position) {
      this.position = data.position;
    }
    if (data.height) {
      this.height = data.height;
    }
    if (data.header) {
      this.header = data.header;
    }
    this.visible = true;

    //need this to retrive sidebar process data without reference of loaded component!
    if (this.componentRef.instance.submitProcessDataToSidebar) {
      this.componentRef.instance.submitProcessDataToSidebar.subscribe((formData: any) => {
        this.defaultDynamicSideBarFormData = formData;
      });
    }
    //need this to manually close inside of loaded component!
    if (this.componentRef.instance.requestSidebarClose) {
      this.componentRef.instance.requestSidebarClose.subscribe((request: any) => {
        if(request){
          this.handleSidebarCloseSubmit();
        }
      });
    }
  }

  handleSidebarCloseSubmit() {
    this.sidebarService.closeSidebar(this.defaultDynamicSideBarFormData);  
    this.visible = false;  
  }
  
  handleSidebarClose(isCatch: boolean) {
    if (isCatch) {
    } else {
      this.handleSidebarCloseSubmit(); // close only on destroy
    }
  }
  // private isViewInitialized = false;
  //  ngAfterViewInit() {
  //   this.isViewInitialized = true;
  //   if (this.pendingData) {
  //     this.loadComponent(this.pendingData);
  //   }
  // }

}
