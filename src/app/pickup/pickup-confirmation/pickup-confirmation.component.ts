import { StageLocationService } from 'src/app/services/stageLocation.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from 'src/app/services/util.service';
import { TranslateService } from '@ngx-translate/core';
import * as moment from 'moment';

@Component({
  selector: 'app-pickup-confirmation',
  templateUrl: './pickup-confirmation.component.html',
  styleUrls: ['./pickup-confirmation.component.scss'],
})
export class PickupConfirmationComponent implements OnInit {
  userDetail;
  tripDetail;
  routeNumber;
  lvsNumber;
  isLoading: boolean = false;
  type;
  stageDetail: any;
  pick_pallets: number | null = null;
  pick_case: number | null = null;
  tripDetailPicker;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private stageLocationService: StageLocationService,
    public utilService: UtilService,
    private translateService: TranslateService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.routeNumber = params.route_number;
      this.lvsNumber = params.lvs_number;
      this.type = params.type;
    });

  }

  // onBack(url, query?) {
  //   this.router.navigate([url], query);
  // }

  onBack(type?: number) {
    this.pick_pallets = null;
    this.pick_case = null;
    const queryParams = {
      route_number: this.routeNumber,
      lvs_number: this.lvsNumber,
    };
    if (this.type == 1) {
      this.router.navigate(['/pickup/location-confirmation'], { queryParams });
    } else {
      this.router.navigate(['/pickup/product-scanner'], { queryParams });
    }
  }


  ionViewWillEnter() {
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
    // this.pick_pallets = '';
    // this.pick_case = '';
    if (this.userDetail.Picker == 2) {
      this.stageDetail = localStorage.getItem('stageLocation');
    }
    this.tripDetail = JSON.parse(localStorage.getItem('tripDetail'));
    this.tripDetailPicker = JSON.parse(localStorage.getItem('tripDetailPicker'));

  }

  onconfirmPick() {
    const params: any = {
      type: this.userDetail.Picker == 2 ? 'Picker' : '',
      Route_No: this.routeNumber,
      product: this.tripDetail.Product || this.tripDetail.product,
      lot: this.tripDetail.Lotnumber,
      location: this.tripDetail.Location,
      stageLocation: this.stageDetail,
      qty: (this.pick_pallets * this.tripDetail.Per_Pallet) + this.pick_case
    };
    this.stageLocationService.confirmPick(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  onConfirm() {
    this.translateService
      .get([
        'COMMON.CONFIRMATION',
        'COMMON.CONFIRM_PICKUP',
        'COMMON.CONFIRM_SUPERVISOR',
      ])
      .subscribe((languageRes: any) => {
        this.utilService.showConfirmationPopup(
          languageRes['COMMON.CONFIRMATION'],
          languageRes[
          this.userDetail.Picker == 2
            ? 'COMMON.CONFIRM_PICKUP'
            : 'COMMON.CONFIRM_SUPERVISOR'
          ],
          (cb) => {
            if (cb === 1) {
              this.isLoading = true;
              this.utilService.showLoading();
              const params: any = {
                type:
                  this.userDetail.Picker == 2
                    ? 'Picker'
                    : this.userDetail.Loading_Supervisor == 2
                      ? 'Supervisor'
                      : '',
                location: this.tripDetail.Location,
                casesqty: Number(this.pick_case),
                palletsqty: Number(this.pick_pallets),
                Route_No: this.routeNumber,
                lineno: this.tripDetail.Line_number,
                userId: this.userDetail.Supervisor_Id,
                site: this.userDetail.Sites,
              };
              if (this.userDetail.Picker == 2) {
                params.stage_loc = this.stageDetail;
              }
              this.stageLocationService.tripConfirm(params).subscribe((res) => {
                this.utilService.dismissLoading();
                this.isLoading = false;
                if (res.success == true) {
                  if (this.userDetail.Picker == 2) {
                    if (this.tripDetailPicker.Total_Picked_lines == 0) {
                      this.pickConfirmInsertFirst()
                    } else if (this.tripDetailPicker.Total_Picked_lines == (this.tripDetailPicker.Total_No_lines - 1)) {
                      this.pickConfirmInsertLast()
                    }
                    this.onconfirmPick();
                  }
                  this.router.navigate(['pickup/lvs-list'], {
                    queryParams: {
                      route_number: this.routeNumber,
                      lvs_number: this.lvsNumber,
                    },
                  });
                  this.pick_pallets = null;
                  this.pick_case = null;
                } else {
                  this.utilService.showToastError('Something went wrong');
                }
              });
            }
          }
        );
      });
  }

  pickConfirmInsertFirst() {
    const params = {
      Route_No: this.routeNumber,
      LVS_No: this.lvsNumber,
      userid: this.userDetail.Supervisor_Id,
    };
    this.stageLocationService.pickConfirmInsert(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  pickConfirmInsertLast() {
    const params = {
      Route_No: this.routeNumber,
      LVS_No: this.lvsNumber,
      userid: this.userDetail.Supervisor_Id,
    };
    this.stageLocationService.pickConfirmInsertLast(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  blockArrows(event: KeyboardEvent) {
    const invalidChars = ['+', 'e', 'E', '.'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
    }
  }

  isConfirmDisabled(): boolean {
    const {
      Pending_Pallets = 0,
      Pending_cases = 0,
      Per_Pallet = 0,
      Picked_Total_qty = 0,
      all_negative_Validation = 0,
      Negative_validation_Pallets,
      Negative_validation_Cases
    } = this.tripDetail;
    const isNegativeValuePickPallets = this.pick_pallets < 0;
    const pickPallets = this.pick_pallets;
    const pickCases = this.pick_case;

    if (pickPallets && pickPallets < Negative_validation_Pallets) {
      return true;
    }

    const hasAnyValue =
      (pickPallets !== null && pickPallets !== undefined && pickPallets !== null) ||
      (pickCases !== null && pickCases !== undefined && pickCases !== null);

    if (!hasAnyValue) return true;

    if (this.userDetail.Picker === 2) {
      if (pickPallets !== null && pickPallets !== undefined) {
        if (pickPallets > Pending_Pallets) return true;
      }

      if (pickCases !== null && pickCases !== undefined) {
        const remainingPallets = Pending_Pallets - (pickPallets || 0);
        const totalCasesPicked = (remainingPallets * Per_Pallet) + Pending_cases;

        const minAllowed = isNegativeValuePickPallets ? Negative_validation_Cases : all_negative_Validation;
        // const minAllowed = all_negative_Validation;
        const maxAllowed = totalCasesPicked;

        if (pickCases < minAllowed || pickCases > maxAllowed) return true;
      }
    }

    return false;
  }


  shouldShowCaseError(): boolean {
    const pendingPallets = this.tripDetail.Pending_Pallets || 0;
    const pendingCases = this.tripDetail.Pending_cases || 0;
    const perPallet = this.tripDetail.Per_Pallet || 0;
    const pickedTotalQty = this.tripDetail.all_negative_Validation || 0;
    const pickNegativeValue = this.tripDetail.Negative_validation_Cases || 0;
    const isNegativeValuePickPallets = this.pick_pallets < 0;
    // if (
    //   (this.pick_pallets && !Number.isFinite(this.pick_pallets)) ||
    //   this.pick_pallets > pendingPallets
    // ) {
    //   return false;
    // }

    const remainingPallets = pendingPallets - (this.pick_pallets || 0);
    const totalCasesPicked = (remainingPallets * perPallet) + pendingCases;

    // const totalCasesPicked = (pendingPallets - this.pick_pallets) * perPallet + (this.tripDetail.Pending_cases || 0);

    const minAllowed = isNegativeValuePickPallets ? pickNegativeValue : pickedTotalQty;
    // const minAllowed = pickedTotalQty;
    const maxAllowed = totalCasesPicked;

    return this.pick_case && (this.pick_case < minAllowed || this.pick_case > maxAllowed);
  }

  onValueChange() { }
}
