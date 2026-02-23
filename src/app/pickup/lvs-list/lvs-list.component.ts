import {
  ChangeDetectorRef,
  Component,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import * as moment from 'moment';

import { StageLocationService } from 'src/app/services/stageLocation.service';
import { UtilService } from 'src/app/services/util.service';
import { AddNotesComponent } from '../add-notes/add-notes.component';
import { IonContent, IonInput, ModalController } from '@ionic/angular';
import { filter, switchMap } from 'rxjs/operators';
import { parseSelectorToR3Selector } from '@angular/compiler/src/core';
@Component({
  selector: 'app-lvs-list',
  templateUrl: './lvs-list.component.html',
  styleUrls: ['./lvs-list.component.scss'],
})
export class LvsListComponent implements OnInit {
  @ViewChildren('palInput') palInput!: QueryList<IonInput>;
  @ViewChildren('csInput') csInput!: QueryList<IonInput>;


  @ViewChild(IonContent, { static: false }) content: IonContent;

  private scrollPosition = 0;
  userDetail;
  lvsDetail = [];
  isLoading: boolean = false;
  routeNumber;
  lvsNumber;
  stageLocation;
  stageLocationList;
  disableFinalize: boolean;
  uniqueStageLoc: any;
  notePageData;
  note: any;
  tripDetailComment: any;
  tripList: any;
  filteredTripList: any;
  pickerValue: any;
  count: boolean = false;
  pickButtonDisabled: boolean;
  constructor(
    private router: Router,
    private stageService: StageLocationService,
    public utilService: UtilService,
    private route: ActivatedRoute,
    private translateService: TranslateService,
    private modalController: ModalController,
    private cdr: ChangeDetectorRef
  ) {
    this.route.queryParams.subscribe((params) => {
      this.routeNumber = params.route_number;
      this.lvsNumber = params.lvs_number;
      this.stageLocation = params.stage_location;
      this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
      this.getLvsDetail();
      this.getLocalStorage();
    });
    
    // this.getLvsList();
  }

  getLocalStorage() {
    this.pickerValue = JSON.parse(localStorage.getItem('tripDetailPicker'));
    this.tripDetailComment = JSON.parse(
      localStorage.getItem('tripDetailSecurity')
    );
  }

  ionViewWillEnter() {
    const savedLocation = localStorage.getItem('selectedLocation');
    if (savedLocation) {
      this.stageLocation = JSON.parse(savedLocation);
    }
    if(this.utilService.loader){
      setTimeout(()=>{
        this.utilService.dismissLoading()
      },500)
    }
  }

  focusScannedInput(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const scannedInfo = JSON.parse(localStorage.getItem('activeProduct'));
        if (!scannedInfo) return resolve(false);
        const index = this.lvsDetail.findIndex(
          (x) =>
            x.product === scannedInfo.product &&
            x.Line_number === scannedInfo.Line_number
        );
        if (index !== -1) {
          const palInputArray = this.palInput.toArray();
          const row = this.lvsDetail[index];

          let input;
          if (!row.Counts_PAL) {
            input = palInputArray[index];
          }

          if (input) {
            setTimeout(() => {
              requestAnimationFrame(() => {
                input.setFocus();
                setTimeout(() => {
                  input.setFocus();
                  resolve(true);
                }, 100);
              });
            }, 50);

            return;
          }
        }

        resolve(false);
      }, 100);
    });
  }

  ngOnInit() {
    this.getLvsList();
  }

  onBack(url, query?) {
    this.router.navigate([url], query);
    localStorage.removeItem('activeProduct');
  }

  goToDetail(item) {
    if (!this.uniqueStageLoc) {
      if (this.userDetail.Picker == 2 && !this.stageLocation) {
        this.utilService.showToastError('Please select stage location');
        return;
      }
    }
    this.content.getScrollElement().then(scrollEl => {
      const scrollTop = scrollEl?.scrollTop || 0;
      localStorage.setItem('scrollPosition', scrollTop.toString());

      localStorage.setItem('tripDetail', JSON.stringify(item));
      this.router.navigate(['/pickup/location-confirmation'], {
        queryParams: {
          route_number: this.routeNumber,
          lvs_number: this.lvsNumber,
        },
      });
    });
  }

  ionViewDidEnter() {
    const savedPosition = localStorage.getItem('scrollPosition');
    if (savedPosition && this.content) {
      setTimeout(() => {
        this.content.scrollToPoint(0, parseInt(savedPosition), 500);
      }, 300);
    }
  }

  ionViewDidLeave() {
    const currentUrl = this.router.url.split('?')[0];
    if (currentUrl != '/pickup/location-confirmation' && currentUrl != 'pickup/pickup-confirmation') {
      localStorage.removeItem('scrollPosition');
    }
  }

  getLvsList() {
    const params = {
      id: this.userDetail.Supervisor_Id,
      type:
        this.userDetail.Picker == 2
          ? 'Picker'
          : this.userDetail.Loading_Supervisor == 2
            ? 'Supervisor'
            : '',
    };
    this.stageService.LVSList(params).subscribe((res) => {
      this.isLoading = false;
      if (res.success == true) {
        this.tripList = res.data;
        this.filteredTripList = res.data;
        if (this.pickerValue) {
          const parsedDetail = this.pickerValue;
          const routeNumber = parsedDetail.Route_Number;
          const matchedPicker = res.data.find(
            (item: any) => item.Route_Number === routeNumber
          );
          if (matchedPicker) {
            this.pickerValue = matchedPicker;
            localStorage.setItem(
              'tripDetailPicker',
              JSON.stringify(matchedPicker)
            );
          }
        }
        let matchedTrip;
        if (this.tripDetailComment) {
          const parsedDetail = this.tripDetailComment;
          const routeNumber = parsedDetail.Route_Number;
          matchedTrip = res.data.find(
            (item: any) => item.Route_Number === routeNumber
          );
          if (matchedTrip) {
            localStorage.setItem(
              'tripDetailSecurity',
              JSON.stringify(matchedTrip)
            );
          }
        }
        if (this.count == true) {
          this.getLocalStorage();
        }
        setTimeout(() => {
          this.focusScannedInput();
        }, 600);
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  getLvsDetail() {
    this.utilService.showLoading();
    const params = {
      route_number: this.routeNumber,
      type:
        this.userDetail.Picker == 2
          ? 'Picker'
          : this.userDetail.Loading_Supervisor == 2
            ? 'Supervisor'
            : '',
    };
    this.stageService.tripDetail(params).subscribe((res) => {
      setTimeout(() => {
        this.utilService.dismissLoading();
      }, 1000);
      if (res.success == true) {
        this.lvsDetail = res.data;
        this.pickButtonDisabled = this.lvsDetail.some(
          (data) => data.Picker_Flag === 2
        );
        this.uniqueStageLoc =
          this.lvsDetail.length > 0 &&
            this.lvsDetail[0].Stage_Loc &&
            this.lvsDetail[0].Stage_Loc !== ' '
            ? this.lvsDetail[0].Stage_Loc
            : null;
        localStorage.setItem('stageLocation', this.uniqueStageLoc);
        if (this.userDetail.Picker == 2) {
          this.disableFinalize = !this.lvsDetail.every(
            (item) => item.Pending_Pallets === 0 && item.Pending_cases === 0
          );
        } else {
          this.disableFinalize = false;
        }
        this.getStageLocationList();
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }
  getLvsDetail1(item) {
    const params = {
      route_number: this.routeNumber,
      type:
        this.userDetail.Picker == 2
          ? 'Picker'
          : this.userDetail.Loading_Supervisor == 2
            ? 'Supervisor'
            : '',
    };
    this.stageService.tripDetail(params).subscribe((res) => {
      this.isLoading = false;
      if (res.success == true) {
        const updatedItem = res.data.find(
          (newValue) => newValue.Line_number === item.Line_number
        );
        if (updatedItem) {
          const index = this.lvsDetail.findIndex(
            (x) => x.Line_number === item.Line_number
          );
          if (index !== -1) {
            this.lvsDetail[index].Match_Status = updatedItem.Match_Status;
          }
        }
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  async focusFirstZeroInput(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const indexToFocus = this.lvsDetail.findIndex(
          (x) => x.Supervisor_flag === 0 && (!x.Counts_PAL || !x.Counts_CS)
        );

        if (indexToFocus !== -1) {
          const palInputsArray = this.palInput.toArray();
          const csInputsArray = this.csInput.toArray();
          const row = this.lvsDetail[indexToFocus];

          let input;
          if (!row.Counts_PAL) {
            input = palInputsArray[indexToFocus];
          } else if (!row.Counts_CS) {
            input = csInputsArray[indexToFocus];
          }

          if (input) {
            setTimeout(() => {
              input.setFocus();
              resolve(true);
            }, 50);
            return;
          }
        }
        resolve(false);
      }, 100);
    });
  }

  tripFinalize() {
    if (this.userDetail.Loading_Supervisor == 2) {
      for (let item of this.lvsDetail) {
        if (item.Match_Status == 'False') {
          this.utilService.showToastError(
            "The picked quantity and the count of the verified quantity doesn't match."
          );
          return;
        }
      }
    }

    this.translateService
      .get(['COMMON.CONFIRMATION', 'COMMON.FINALIZE_CONFIRMATION'])
      .subscribe((languageRes: any) => {
        this.utilService.showConfirmationPopup(
          languageRes['COMMON.CONFIRMATION'],
          languageRes['COMMON.FINALIZE_CONFIRMATION'],
          (cb) => {
            if (cb === 1) {
              this.isLoading = true;
              this.utilService.showLoading();

              this.stageService.tripFinalizeService(this.lvsNumber).subscribe((res) => {
                if (res.success == true) {
                  this.utilService.showToastSucccess(res.messages);
                  if (this.userDetail.Picker == 2) {
                    for (let item of this.lvsDetail) {
                      if (item.Picker_Flag === 0) {
                        this.utilService.showToastError(
                          'There are unpicked products in this route.'
                        );
                        this.utilService.dismissLoading();
                        this.isLoading = false;
                        return;
                      }
                    }
                  }
                  const params = {
                    Route_No: this.routeNumber,
                    lvs_no: this.lvsNumber,
                    userid: this.userDetail.Supervisor_Id,
                    type:
                      this.userDetail.Picker == 2
                        ? 'Picker'
                        : this.userDetail.Loading_Supervisor == 2
                          ? 'Supervisor'
                          : '',
                  };

                  this.stageService.tripFinalize(params).subscribe((finalRes) => {
                    this.utilService.dismissLoading();
                    this.isLoading = false;

                    if (this.userDetail.Picker == 2) {
                      this.finalizePickInsert();
                    }
                    if (this.userDetail.Loading_Supervisor == 2) {
                      this.finalizeSupInsert();
                    }

                    if (finalRes.success == true) {
                      this.router.navigate(['/pickup']);
                    } else {
                      this.utilService.showToastError('Something went wrong');
                    }
                  });
                } else {
                  this.utilService.dismissLoading();
                  this.isLoading = false;
                  this.utilService.showToastError('Something went wrong');
                }
              });
            }
          }
        );
      });
  }

  finalizePickInsert() {
    const params = {
      Route_No: this.routeNumber,
      userid: this.userDetail.Supervisor_Id,
      lvs_no: this.lvsNumber,
    };
    this.stageService.finalizePickInsert(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }
  finalizeSupInsert() {
    const params = {
      Route_No: this.routeNumber,
      userid: this.userDetail.Supervisor_Id,
      lvs_no: this.lvsNumber,
    };
    this.stageService.finalizeSupInsert(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  tripDrop() {
    this.translateService
      .get(['COMMON.CONFIRMATION', 'COMMON.DROP_CONFIRMATION'])
      .subscribe((languageRes: any) => {
        this.utilService.showConfirmationPopup(
          languageRes['COMMON.CONFIRMATION'],
          languageRes['COMMON.DROP_CONFIRMATION'],
          (cb) => {
            if (cb === 1) {
              this.isLoading = true;
              this.utilService.showLoading();
              this.stageService.tripDrop(this.lvsNumber).subscribe((res) => {
                this.utilService.dismissLoading();
                this.isLoading = false;
                if (res.success == true) {
                  this.utilService.showToastSucccess(res.messages);
                  // this.router.navigate(['/pickup']);
                } else {
                  this.utilService.showToastError('Something went wrong');
                }
              });
            }
          }
        );
      });
  }

  tripStopPick() {
    this.translateService
      .get(['COMMON.CONFIRMATION', 'COMMON.STOP_CONFIRMATION'])
      .subscribe((languageRes: any) => {
        this.utilService.showConfirmationPopup(
          languageRes['COMMON.CONFIRMATION'],
          languageRes['COMMON.STOP_CONFIRMATION'],
          (cb) => {
            if (cb === 1) {
              this.isLoading = true;
              this.utilService.showLoading();
              this.stageService.stopPick(this.lvsNumber).subscribe((res) => {
                this.utilService.dismissLoading();
                this.isLoading = false;
                this.stopPickInsert();
                if (res.success == true) {
                  this.utilService.showToastSucccess(res.messages);
                  this.router.navigate(['/pickup']);
                } else {
                  this.utilService.showToastError('Something went wrong');
                }
              });
            }
          }
        );
      });
  }

  stopPickInsert() {
    const params = {
      Route_No: this.routeNumber,
      userid: this.userDetail.Supervisor_Id,
      lvs_no: this.lvsNumber,
    };
    this.stageService.stopPickInsert(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  getStageLocationList() {
    this.isLoading = true;
    this.stageService.stageLocation(this.lvsDetail[0].Site).subscribe((res) => {
      this.isLoading = false;
      if (res.success == true) {
        this.stageLocationList = res.data;
        this.getLvsList();
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  onStageLocationChange(stageLocation: any) {
    if (stageLocation) {
      localStorage.setItem('stageLocation', stageLocation.Stage_Location);
    } else {
      localStorage.removeItem('stageLocation');
    }
  }

  tripNotAuthorize() {
    this.translateService
      .get(['COMMON.CONFIRMATION', 'COMMON.NOT_AUTHORIZED_CONFIRMATION'])
      .subscribe((languageRes: any) => {
        this.utilService.showConfirmationPopup(
          languageRes['COMMON.CONFIRMATION'],
          languageRes['COMMON.NOT_AUTHORIZED_CONFIRMATION'],
          (cb) => {
            if (cb === 1) {
              this.addNote();
              this.notAuthorizeSecInsert();
              // this.isLoading = true;
              // this.utilService.showLoading();
              // const params = {
              //   Route_No: this.routeNumber,
              //   userid:this.userDetail.Supervisor_Id
              // };
              // this.stageService.tripNotFinalize(params).subscribe((res) => {
              //   this.utilService.dismissLoading();
              //   this.isLoading = false;
              //   if (res.success == true) {
              //     this.router.navigate(['/pickup']);
              //   } else {
              //     this.utilService.showToastError('Something went wrong');
              //   }
              // });
            }
          }
        );
      });
  }

  notAuthorizeSecInsert() {
    const params = {
      Route_No: this.routeNumber,
      userid: this.userDetail.Supervisor_Id,
      lvs_no: this.lvsNumber,
    };
    this.stageService.notAuthorizeSecInsert(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  async addNote() {
    const modal = await this.modalController.create({
      component: AddNotesComponent,
      componentProps: {
        notePageData: this.notePageData?.data,
        routeNumber: this.routeNumber,
      },
    });
    await modal.present();
    this.notePageData = await modal.onDidDismiss();
    if (this.notePageData && this.notePageData.data) {
      this.note = this.notePageData.data;
      const storedReport = await this.utilService.getStorageData('report');
      await this.utilService.setStorageData('report', storedReport);
    }
  }

  storeOldValue(item, key: 'Counts_CS' | 'Counts_PAL') {
    item._oldValue = item[key];
  }

  getCountsPalDisplayValue(item: any): string | number {
    if (item.Supervisor_flag === 2 && item.Counts_PAL === 0) {
      return 0;
    } else if (item.Supervisor_flag === 0 && item.Counts_PAL === 0) {
      return '';
    } else {
      return item.Counts_PAL ?? '';
    }
  }

  getCountsCSDisplayValue(item: any): string | number {
    if (item.Supervisor_flag === 2 && item.Counts_CS === 0) {
      return 0;
    } else if (item.Supervisor_flag === 0 && item.Counts_CS === 0) {
      return '';
    } else {
      return item.Counts_CS ?? '';
    }
  }

  // enableEdit(event, item, type, index) {
  //   let qty = (event.target.value || '').trim();
  //   if (qty === '') {
  //     qty = '';
  //   }
  //   const parsedQty = Number(qty);
  //   if (!isNaN(parsedQty)) {
  //     item.Supervisor_flag = 2;
  //     if (type === 1 && item.Counts_PAL !== parsedQty) {
  //       item.Counts_PAL = parsedQty;
  //       setTimeout(() => {
  //         this.supPallets(item, parsedQty);
  //       }, 200);
  //       if (this.tripDetailComment.Supervisor_Picked_Lines == 0) {
  //         this.supConfirmInsertFirst()
  //       } else if (this.tripDetailComment.Supervisor_Picked_Lines == (this.tripDetailComment.Total_No_lines - 1) && item.Supervisor_flag == 0) {
  //         this.supConfirmInsertLast()
  //       }
  //     } else if (type === 2 && item.Counts_CS !== parsedQty) {
  //       item.Counts_CS = parsedQty;
  //       setTimeout(() => {
  //         this.supCases(item, parsedQty);
  //       }, 200);
  //       if (this.tripDetailComment.Supervisor_Picked_Lines == 0) {
  //         this.supConfirmInsertFirst()
  //       } else if (this.tripDetailComment.Supervisor_Picked_Lines == (this.tripDetailComment.Total_No_lines - 1) && item.Supervisor_flag == 0) {
  //         this.supConfirmInsertLast()
  //       }
  //     }
  //   }
  // }

  enableEdit(event, item, type, index) {
    let qty = event.target.value || '';
    if (qty === '') {
      return;
    }

    const parsedQty = Number(qty);
    if (isNaN(parsedQty)) {
      return;
    }

    if (type === 1) {
      if (
        this.tripDetailComment.Supervisor_Picked_Lines ==
        this.tripDetailComment.Total_No_lines - 1 &&
        item.Supervisor_flag == 0
      ) {
        this.supConfirmInsertLast();
      } else if (this.tripDetailComment.Supervisor_Picked_Lines == 0) {
        this.supConfirmInsertFirst();
      }

      item.Counts_PAL = parsedQty;
      item.Supervisor_flag = 2;

      setTimeout(() => {
        this.supPallets(item, parsedQty);
      }, 200);
    } else if (type === 2) {
      if (
        this.tripDetailComment.Supervisor_Picked_Lines ==
        this.tripDetailComment.Total_No_lines - 1 &&
        item.Supervisor_flag == 0) {
        this.supConfirmInsertLast();
      } else if (this.tripDetailComment.Supervisor_Picked_Lines == 0
      ) {
        this.supConfirmInsertFirst();
      }
      item.Counts_CS = parsedQty;
      item.Supervisor_flag = 2;
      setTimeout(() => {
        this.supCases(item, parsedQty);
      }, 200);
    }
  }

  supConfirmInsertFirst() {
    const params = {
      Route_No: this.routeNumber,
      LVS_No: this.lvsNumber,
      userid: this.userDetail.Supervisor_Id,
    };
    this.stageService.supConfirmInsert(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  supConfirmInsertLast() {
    const params = {
      Route_No: this.routeNumber,
      LVS_No: this.lvsNumber,
      userid: this.userDetail.Supervisor_Id,
    };
    this.stageService.supConfirmInsertLast(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  supPallets(item, qty) {
    const params = {
      palletsqty: qty,
      Route_No: this.routeNumber,
      lineno: item.Line_number,
      userId: this.userDetail.Supervisor_Id,
      site: this.userDetail.Sites,
    };
    this.stageService.supPallets(params).subscribe((res) => {
      this.isLoading = false;
      if (res.success == true) {
        this.count = true;
        this.getLvsDetail1(item);
        this.getLvsList();
      } else {
      }
    });
  }

  supCases(item, qty) {
    const params = {
      casesqty: qty,
      Route_No: this.routeNumber,
      lineno: item.Line_number,
      userId: this.userDetail.Supervisor_Id,
      site: this.userDetail.Sites,
    };
    this.stageService.supCases(params).subscribe((res) => {
      this.isLoading = false;
      if (res.success == true) {
        this.count = true;
        this.getLvsDetail1(item);
        this.getLvsList();
      } else {
      }
    });
  }

  scanItem(item: any) {
    localStorage.setItem('activeProduct', JSON.stringify(item));
    this.router.navigate(['/pickup/product-scanner'], {
      queryParams: {
        route_number: this.routeNumber,
        lvs_number: this.lvsNumber,
        type: 3,
      },
    });
  }

  blockArrows(event: KeyboardEvent) {
    const invalidChars = ['-', '+', 'e', 'E', '.'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
    }
  }

  getTotalPallets(): number {
    return this.lvsDetail?.reduce(
      (acc, item) => acc + Number(item.Counts_PAL || 0),
      0
    );
  }

  getTotalCases(): number {
    return this.lvsDetail?.reduce(
      (acc, item) => acc + Number(item.Counts_CS || 0),
      0
    );
  }

  tripSecAuthorize() {
    this.translateService
      .get(['COMMON.CONFIRMATION', 'COMMON.AUTHORIZED_CONFIRMATION'])
      .subscribe((languageRes: any) => {
        this.utilService.showConfirmationPopup(
          languageRes['COMMON.CONFIRMATION'],
          languageRes['COMMON.AUTHORIZED_CONFIRMATION'],
          (cb) => {
            if (cb === 1) {
              this.isLoading = true;
              this.utilService.showLoading();
              const params = {
                Route_No: this.routeNumber,
                userid: this.userDetail.Supervisor_Id,
              };
              this.stageService.tripSecAuthorize(params).subscribe((res) => {
                this.utilService.dismissLoading();
                this.isLoading = false;
                this.authorizeSecInsert();
                if (res.success == true) {
                  this.router.navigate(['/pickup']);
                } else {
                  this.utilService.showToastError('Something went wrong');
                }
              });
            }
          }
        );
      });
  }

  authorizeSecInsert() {
    const params = {
      Route_No: this.routeNumber,
      userid: this.userDetail.Supervisor_Id,
      lvs_no: this.lvsNumber,
    };
    this.stageService.authorizeSecInsert(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }
}
