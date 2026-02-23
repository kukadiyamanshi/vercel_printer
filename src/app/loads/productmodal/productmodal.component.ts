import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from './../../services/util.service';
import { Component, Input, OnInit } from '@angular/core';

import { ModalController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { StageLocationService } from 'src/app/services/stageLocation.service';
import { StagingModalComponent } from './staging-modal/staging-modal.component';
import * as moment from 'moment';

@Component({
  selector: 'app-productmodal',
  templateUrl: './productmodal.component.html',
  styleUrls: ['./productmodal.component.scss'],
})
export class ProductmodalComponent implements OnInit {
  userDetail;
  productList;
  tripList;
   screenType;
  stageLocation: string = '';
  dropdownVisible: boolean = false;
  isConfirmEnabled: boolean = false;
  submitted = false;
  type;
  stageList: any;
  errorMessage = false;
  constructor(
    private translateService: TranslateService,
    public utilService: UtilService,
    private modalController: ModalController,
    private stageLocationService: StageLocationService,
    private router: Router,
    private route: ActivatedRoute
  ) {
     this.screenType = this.route.snapshot.queryParams.type;
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
    this.route.queryParams.subscribe((params) => {
      this.type = params.type;
    });
  }

  ngOnInit() { }

  ionViewWillEnter() {
    this.tripList = JSON.parse(localStorage.getItem('tripList'));
    if (this.type !== 'truck') {
      // this.productDetail();
      this.getStageList();
    }
    this.getCountDetail();
  }

  // onCheckCondition() {
  //  if(this.productList){
  //   return !this.productList.every(item =>
  //     item.COUNT_QTY !== null && item.COUNT_QTY !== undefined &&  item.COUNT_QTY !== 0
  //   );
  //  }
  // }

  productDetail() {
    this.utilService.showLoading();
    this.stageLocationService
      .productDetail(this.tripList.Vehicle, this.userDetail.Sites)
      .subscribe((res) => {
        setTimeout(() => {
          this.utilService.dismissLoading();
        }, 500);
        if ((res.success = true)) {
          this.productList = res.data;
        } else {
          this.utilService.showToastError('Something went wrong');
        }
        this.getStageList();
      });
  }

  goBack() {
    this.router.navigate(['/loads'], { queryParams: { type: this.type } });
  }

  moveToStage() {
    if (this.stageLocation) {
      this.errorMessage = false;
      this.translateService
        .get([
          'COMMON.CONFIRMATION',
          'COMMON.CONFIRM_UPDATE_STAGING_LOCATION',
          'COMMON.LOCATION',
        ])
        .subscribe((languageRes: any) => {
          this.utilService.showConfirmationPopup(
            languageRes['COMMON.CONFIRMATION'],
            languageRes['COMMON.CONFIRM_UPDATE_STAGING_LOCATION'] +
            ' ' +
            `${this.stageLocation}` +
            ' ' +
            languageRes['COMMON.LOCATION'],
            (cb) => {
              if (cb == 1) {
                const params = {
                  I_XCODEYVE: this.tripList.Vehicle,
                  I_XSTOFCY: this.tripList.Site,
                  I_XVRSEL: this.tripList.Route_Number,
                  I_XSTAGELOC: this.stageLocation,
                };
                this.utilService.showLoading();
                this.stageLocationService
                  .moveToStageLocation(params)
                  .subscribe((res) => {
                    setTimeout(() => {
                      this.utilService.dismissLoading();
                    }, 500);
                    if (res.success == true) {
                      this.router.navigate(['/loads'], {
                        queryParams: { type: this.type },
                      });
                      this.router.navigate(['/dashboard']);
                      localStorage.removeItem('tripList');
                      this.utilService.showToastSucccess(res.messages);
                    } else {
                      this.utilService.showToastError(res.messages);
                    }
                  });
              }
            }
          );
        });
    } else {
      this.errorMessage = true;
    }
  }

  onConfirm(type) {
    this.translateService
      .get([
        'COMMON.CONFIRMATION',
        'COMMON.CONFIRM_COUNT_ROUTE',
        'COMMON.SAVE_COUNT_ROUTE',
      ])
      .subscribe((languageRes: any) => {
        if (type == 'save') {
          this.utilService.showConfirmationPopup(
            languageRes['COMMON.CONFIRMATION'],
            languageRes['COMMON.SAVE_COUNT_ROUTE'],
            (cb) => {
              if (cb == 1) {
                this.save(type);
              }
            }
          );
        } else {
          this.utilService.showConfirmationPopup(
            languageRes['COMMON.CONFIRMATION'],
            languageRes['COMMON.CONFIRM_COUNT_ROUTE'],
            (cb) => {
              if (cb == 1) {
                this.save(type);
              }
            }
          );
        }
      });
  }

  save(type) {
    this.utilService.showLoading();
    // this.tripList.Date = moment(this.tripList.Date).format('YYYYMMDD');
    const params = {
      Type: type,
      I_XFCY: this.tripList.Site,
      I_XDATE: this.tripList.Date,
      I_XVRSEL: this.tripList.Route_Number,
      I_XVEHICLE: this.tripList.Vehicle,
      I_XDRIVER: this.tripList.Driver_ID,
      Lot_Number: this.productList.Lot_Number,
      LVS_NO: this.tripList.LVS_No,
      I_XAPPUSER: this.userDetail.Supervisor_Id,
      array: this.productList,
    };
    this.stageLocationService.confirmCount(params).subscribe((res) => {
      if (res.success == true) {
        setTimeout(() => {
          this.utilService.dismissLoading();
          if (type == 'save') {
            localStorage.removeItem('tripList');
            this.router.navigate(['/loads'], {
              queryParams: { type: this.type },
            });
            this.utilService.showToastSucccess(
              'Count Quantity entered Successfully'
            );
          } else {
            localStorage.removeItem('tripList');
            this.router.navigate(['/loads'], {
              queryParams: { type: this.type },
            });
            this.utilService.showToastSucccess(
              'The stock has been confirmed, and load in has been Completed'
            );
          }
        }, 500);
      } else {
        this.utilService.dismissLoading();
        this.utilService.showToastError(res.messages);
      }
    });
  }

  saveReport() {
    this.translateService
      .get([
        'COMMON.CONFIRMATION',
        'COMMON.CONFIRM_LOADS_REPORT',
      ])
      .subscribe((languageRes: any) => {
        this.utilService.showConfirmationPopup(
          languageRes['COMMON.CONFIRMATION'],
          languageRes['COMMON.CONFIRM_LOADS_REPORT'],
          (cb) => {
            if (cb == 1) {
              this.utilService.showLoading();
              const params = {
                I_XVRNUM: this.tripList.Route_Number,
              };
              this.stageLocationService.loadsReport(params).subscribe((res) => {
                setTimeout(() => {
                  this.utilService.dismissLoading();
                  this.router.navigate(['loads/loads-report'],{ queryParams: { type: this.screenType } });
                }, 500);
                if (res.success == true) {
                  this.utilService.showToastSucccess(res.messages);
                } else {
                  this.utilService.showToastError(res.messages);
                }
              }, (err) => {
                this.utilService.dismissLoading();
                this.utilService.showErrorCall(err);
              });
            }
          });
      });
  }

  getStageList() {
    this.stageLocationService.stageList(this.tripList.Site).subscribe((res) => {
      if ((res.success = true)) {
        this.stageList = res.data;
        this.stageLocation = res.data[0].Stage_Location;
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  async openModal() {
    const modal = await this.modalController.create({
      component: StagingModalComponent,
      cssClass: 'stage-modal',
      componentProps: {
        options: this.stageList,
      },
    });
    modal.onDidDismiss().then((data) => {
      if (data.data) {
        this.stageLocation = data.data;
      }
    });

    await modal.present();
  }

  getCountDetail() {
    this.utilService.showLoading();
    this.stageLocationService
      .countProductDetail(this.tripList.Route_Number)
      .subscribe((res) => {
        setTimeout(() => {
          this.utilService.dismissLoading();
        }, 500);
        if ((res.success = true)) {
          this.productList = res.data;
          this.productList = this.productList.map((item) => {
            item.Count_qty = 0;
            return item;
          });
          if (this.tripList.Status == 'Counts In Process') {
            this.getCountQty();
          }
          if (this.type == 'truck') {
            this.getQTY();
          }
        } else {
          this.utilService.showToastError('Something went wrong');
        }
      });
  }

  getQTY() {
    this.stageLocationService
      .countPOQty(this.tripList.Route_Number)
      .subscribe((res) => {
        if ((res.success = true)) {
          this.productList.map((x) => {
            res.data.map((y) => {
              if (x.product == y.product) {
                if (y.Expected_QTY) {
                  return (x.Expected_QTY = y.Expected_QTY);
                } else {
                  return (x.Expected_QTY = 0);
                }
              }
            });
          });
        } else {
          this.utilService.showToastError('Something went wrong');
        }
      });
  }

  getCountQty() {
    this.stageLocationService
      .countQty(this.tripList.Route_Number)
      .subscribe((res) => {
        if ((res.success = true)) {
          this.productList = res.data;
          // this.productList.map(x => {
          //   res.data.map(y => {
          //     if (x.product == y.Product) {
          //       if (y.Count_qty) {
          //         return  x.COUNT_QTY = y.Count_qty;
          //       } else {
          //         return x.COUNT_QTY = 0;
          //       }
          //     }
          //   })
          // })
        } else {
          this.utilService.showToastError('Something went wrong');
        }
      });
  }

  checkNegative(event: KeyboardEvent, item) {
    const value = item.Count_qty;
    if (value < 0) {
      return (item.Count_qty = 0);
    }
  }
}
