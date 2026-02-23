import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import * as _ from 'lodash';

import { UtilService } from './../services/util.service';
import { StageLocationService } from '../services/stageLocation.service';
@Component({
  selector: 'app-loads',
  templateUrl: './loads.page.html',
  styleUrls: ['./loads.page.scss'],
})
export class LoadsPage implements OnInit {
  title = '';
  tripList = [];
  screenType;
  selectedValue: string = '1';
  isButtonEnabled: boolean = true;
  userDetail;
  isLoading: boolean = false;
  filteredTripList: any[];
  searchTerm: string = '';
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private stageLocationService: StageLocationService,
    public utilService: UtilService,
    private translateService: TranslateService
  ) {
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
  }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.screenType = this.route.snapshot.queryParams.type;
    this.clearSearch();
    this.title =
      this.screenType === 'truck'
        ? 'DASHBOARD.LOAD_VEHICLE'
        : 'DASHBOARD.LOAD_STAGE_TRUCK';
    if (this.screenType !== 'truck') {
      this.getTripList();
    } else {
      this.getCountTripList();
    }
  }

  ionViewWillLeave() {
    this.filteredTripList = [];
    this.tripList = [];
  }

  clearSearch() {
    this.searchTerm = '';
    this.filteredTripList = [...this.tripList];
  }

  onBack(url) {
    this.router.navigate([url]);
  }

  async openModel(item) {
    localStorage.setItem('tripList', JSON.stringify(item));
    this.router.navigate(['/loads/product-modal'], { queryParams: { type: this.screenType } });
  }

  getTripList() {
    this.isLoading = true;
    this.utilService.showLoading();
    this.stageLocationService.tripList(this.userDetail.Supervisor_Id).subscribe(res => {
      setTimeout(() => {
        this.isLoading = false;
        this.utilService.dismissLoading();
      }, 500);
      if (res.success = true) {
        this.tripList = res.data;
        this.filteredTripList = [...this.tripList];
        this.filteredTripList.sort((a, b) => {
          if (a.LVS_No < b.LVS_No) {
            return 1;
          }
          if (a.LVS_No > b.LVS_No) {
            return -1;
          }
          return 0;
        });
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    })
  }

  getCountTripList() {
    this.isLoading = true;
    this.utilService.showLoading();
    this.filteredTripList = [];
    this.stageLocationService.countTripList(this.userDetail.Supervisor_Id).subscribe(res => {
      setTimeout(() => {
        this.isLoading = false;
        this.utilService.dismissLoading();
      }, 500);
      if (res.success === true && res.data && res.data.length > 0) {
        res.data.map(x => {
          if (x.Status !== 'Loads In Completed') {
            this.tripList.push(x);
          }
        })
        this.filteredTripList = this.sortTrips(this.tripList);
      } else {
        const messages = ['COMMON.NO_DATA_FOUND'];
        this.translateService.get(messages).subscribe(languageRes => {
          this.utilService.showToastError(languageRes['COMMON.NO_DATA_FOUND']);
        });
      }
    });
  }

  sortTrips(trips: any[]): any[] {
    const countsInProcess = trips.filter(item => item.Status === 'Counts In Process');
    const others = trips.filter(item => item.Status !== 'Counts In Process');
    countsInProcess.sort((a, b) => this.compareLVS_No(b.LVS_No, a.LVS_No));
    others.sort((a, b) => this.compareLVS_No(b.LVS_No, a.LVS_No));
    return [...countsInProcess, ...others];
  }

  compareLVS_No(a: string, b: string): number {
    const regex = /(\d+)|(\D+)/g;

    let aParts = a.match(regex) || [];
    let bParts = b.match(regex) || [];

    for (let i = 0; i < Math.min(aParts.length, bParts.length); i++) {
      let aPart = aParts[i];
      let bPart = bParts[i];
      if (!isNaN(Number(aPart)) && !isNaN(Number(bPart))) {
        if (Number(aPart) !== Number(bPart)) {
          return Number(aPart) - Number(bPart);
        }
      }
      else if (aPart !== bPart) {
        return aPart.localeCompare(bPart);
      }
    }

    return bParts.length - aParts.length;
  }



  filterList(event) {
    const searchTerm = event.target.value.toLowerCase();
    this.filteredTripList = this.tripList.filter(contract =>
      contract.Route_Number.toLowerCase().includes(searchTerm) ||
      contract.LVS_No.toLowerCase().includes(searchTerm) ||
      contract.Driver_Name.toLowerCase().includes(searchTerm) ||
      contract.Driver_ID.toLowerCase().includes(searchTerm) ||
      contract.Vehicle.toLowerCase().includes(searchTerm) ||
      (this.screenType === 'truck' && contract.Stage_Location.toLowerCase().includes(searchTerm))
    );
  }


}
