import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PickupComponent } from './pickup.component';
import { LvsListComponent } from './lvs-list/lvs-list.component';
import { LocationConfirmationComponent } from './location-confirmation/location-confirmation.component';
import { PickupConfirmationComponent } from './pickup-confirmation/pickup-confirmation.component';
import { ProductScannerComponent } from './product-scanner/product-scanner.component';

const routes: Routes = [
  {
    path:'',
    component:PickupComponent
  },
  {
    path:'lvs-list',
    component:LvsListComponent
  },
  {
      path:'location-confirmation',
      component:LocationConfirmationComponent
    },
    {
      path:'pickup-confirmation',
      component:PickupConfirmationComponent
    },
    {
      path:'product-scanner',
      component:ProductScannerComponent
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PickupRoutingModule { }
