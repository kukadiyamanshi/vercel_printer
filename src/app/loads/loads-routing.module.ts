import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LoadsPage } from './loads.page';
import { ProductmodalComponent } from './productmodal/productmodal.component';
import { LoadReportComponent } from './load-report/load-report.component';

const routes: Routes = [
  {
    path: '',
    component: LoadsPage
  },
  {
    path:'product-modal',
    component:ProductmodalComponent
  },
  {
    path:'loads-report',
    component:LoadReportComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LoadsPageRoutingModule { }
