import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { StageLocationService } from 'src/app/services/stageLocation.service';
import { UtilService } from 'src/app/services/util.service';

@Component({
  selector: 'app-location-confirmation',
  templateUrl: './location-confirmation.component.html',
  styleUrls: ['./location-confirmation.component.scss'],
})
export class LocationConfirmationComponent implements OnInit {
  userDetail;
  tripDetail;
  lvsNumber;
  routeNumber;
  product;
  locationList;
  isLoading;
  location;
  type;
  isConfirmEnabled = true;
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public utilService: UtilService,
    private stageService: StageLocationService
  ) {
    this.route.queryParams.subscribe((params) => {
      this.routeNumber = params.route_number;
      this.lvsNumber = params.lvs_number;
      this.type = params.type;
    });
  }

  ngOnInit() { }

  onLocationChange(selectedLocation: any) {
    const data = JSON.parse(localStorage.getItem('tripDetail'));
    data.Location = selectedLocation.Stage_Location;
    localStorage.setItem('tripDetail', JSON.stringify(data));
  }

  onBack(url, queryParams?) {
    this.router.navigate([url], queryParams);
    localStorage.removeItem('scanned_product');
    localStorage.removeItem('scanned_location');
  }

  ionViewWillEnter() {
    this.location = null;
    this.product = null;
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
    this.tripDetail = JSON.parse(localStorage.getItem('tripDetail'));
    this.getLocationList();
    const scannedLocation = localStorage.getItem('scanned_location');
    const scannedProduct = localStorage.getItem('scanned_product');

    if (scannedLocation) {
      this.location = scannedLocation;
    }

    if (scannedProduct) {
      this.product = scannedProduct;
    }
  }

  handleScan(scanType: 'location' | 'product') {
    this.router.navigate(['/pickup/product-scanner'], {
      queryParams: {
        route_number: this.routeNumber,
        lvs_number: this.lvsNumber,
        scan_type: scanType,
      },
    });
  }

  onConfirm() {
    this.router.navigate(['/pickup/pickup-confirmation'], {
      queryParams: {
        route_number: this.routeNumber,
        lvs_number: this.lvsNumber,
        type: 1,
      },
    });
    localStorage.removeItem('scanned_product');
    localStorage.removeItem('scanned_location');
  }

  getLocationList() {
    this.isLoading = true;
    this.utilService.showLoading();
    this.stageService.tripLocation(this.tripDetail.Site).subscribe((res) => {
      setTimeout(() => {
        this.utilService.dismissLoading();
      }, 1000);
      this.isLoading = false;
      if (res.success == true) {
        this.locationList = res.data;
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }


  isInvalidCode(type: string): boolean {
    if (type === 'location') {
      if (!this.location || !this.tripDetail?.Location) return false;
      return this.tripDetail.Location.toLowerCase() !== this.location.toLowerCase();
    } else if (type === 'product') {
      if (!this.product) return false;

      const actualProduct = this.tripDetail?.Product || this.tripDetail?.product;
      if (!actualProduct) return false;

      return actualProduct.toLowerCase() !== this.product.toLowerCase();
    }
    return false;
  }


}
