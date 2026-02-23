import { IonicModule } from '@ionic/angular';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PickupRoutingModule } from './pickup-routing.module';
import { PickupComponent } from './pickup.component';
import { TranslateModule } from '@ngx-translate/core';
import { LvsListComponent } from './lvs-list/lvs-list.component';
import { LocationConfirmationComponent } from './location-confirmation/location-confirmation.component';
import { PickupConfirmationComponent } from './pickup-confirmation/pickup-confirmation.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ProductScannerComponent } from './product-scanner/product-scanner.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddNotesComponent } from './add-notes/add-notes.component';


@NgModule({
  declarations: [PickupComponent,LvsListComponent,LocationConfirmationComponent,PickupConfirmationComponent,ProductScannerComponent,AddNotesComponent],
  imports: [
    CommonModule,
    PickupRoutingModule,
    TranslateModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule
  ]
})
export class PickupModule { }
