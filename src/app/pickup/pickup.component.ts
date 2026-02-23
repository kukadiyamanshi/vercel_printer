import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StageLocationService } from '../services/stageLocation.service';
import { UtilService } from '../services/util.service';

@Component({
  selector: 'app-pickup',
  templateUrl: './pickup.component.html',
  styleUrls: ['./pickup.component.scss'],
})
export class PickupComponent implements OnInit {
  searchTerm;
  tripList;
  filteredTripList;
  userDetail;
  isLoading: boolean = false;
  constructor(private router: Router,
    private stageService: StageLocationService,
    public utilService: UtilService
  ) { }

  ngOnInit() {

  }

  ionViewWillEnter() {
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
    this.getLvsList();
  }

  onBack(url, item?) {
    if (this.userDetail.Picker == 2) {
      localStorage.setItem('tripDetailPicker', JSON.stringify(item))
    }
    localStorage.setItem('tripDetailSecurity', JSON.stringify(item))
    this.searchTerm = "";
    setTimeout(() => {
      this.router.navigate([url], { queryParams: { route_number: item?.Route_Number, lvs_number: item?.LVS_No } });
    }, 200)
  }

  getLvsList() {
    this.isLoading = true;
    this.utilService.showLoading();
    const params = {
      id: this.userDetail.Supervisor_Id,
      type: this.userDetail.Picker == 2 ? 'Picker' : this.userDetail.Loading_Supervisor == 2 ? 'Supervisor' : ''
    }
    this.stageService.LVSList(params).subscribe(res => {
      this.utilService.dismissLoading();
      this.isLoading = false;
      if (res.success == true) {
        this.tripList = res.data;
        this.filteredTripList = res.data;
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    })
  }

  filterList(event) {
    const searchTerm = event.target.value ? event.target.value.toLowerCase() : '';
    this.filteredTripList = this.tripList.filter(item =>
      item.Route_Number && item.Route_Number.toLowerCase().includes(searchTerm) ||
      item.LVS_No && item.LVS_No.toLowerCase().includes(searchTerm) ||
      item.Driver_Name && item.Driver_Name.toLowerCase().includes(searchTerm) ||
      item.Driver_ID && item.Driver_ID.toLowerCase().includes(searchTerm) ||
      item.Route_Driver_Name && item.Route_Driver_Name.toLowerCase().includes(searchTerm) ||
      item.Route_Driver_ID && item.Route_Driver_ID.toLowerCase().includes(searchTerm) ||
      item.Vehicle && item.Vehicle.toLowerCase().includes(searchTerm) ||
      item.Stage_Location && item.Stage_Location.toLowerCase().includes(searchTerm)
    );
  }
}
