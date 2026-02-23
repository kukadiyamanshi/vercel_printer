import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LoadsPageRoutingModule } from './loads-routing.module';

import { LoadsPage } from './loads.page';
import { TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '../shared/shared.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { ProductmodalComponent } from './productmodal/productmodal.component';
import { StagingModalComponent } from './productmodal/staging-modal/staging-modal.component';
import { LoadReportComponent } from './load-report/load-report.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LoadsPageRoutingModule,
    TranslateModule,
    ReactiveFormsModule,
    SharedModule,
    NgSelectModule
  ],
  declarations: [LoadsPage,ProductmodalComponent,StagingModalComponent,LoadReportComponent]
})
export class LoadsPageModule { }
