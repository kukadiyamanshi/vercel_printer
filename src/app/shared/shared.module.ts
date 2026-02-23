import { NgModule } from '@angular/core';
import { FilterPipe } from './guards/directives/filter.pipes';
import { CommonModule } from '@angular/common';
@NgModule({
    imports: [CommonModule],
    exports: [FilterPipe],
    declarations: [FilterPipe],
    providers: [],
})
export class SharedModule { }
