import { Component, OnInit } from '@angular/core';

import { PopoverController } from '@ionic/angular';

import { TranslateService } from '@ngx-translate/core';

import { AuthService } from 'src/app/services/auth.service';
import { StageLocationService } from 'src/app/services/stageLocation.service';
import { UtilService } from 'src/app/services/util.service';
@Component({
  selector: 'app-action-popover',
  templateUrl: './action-popover.component.html',
  styleUrls: ['./action-popover.component.scss'],
})
export class ActionPopoverComponent implements OnInit {
  userDetail: any;

  constructor(
    public popoverController: PopoverController,
    private translateService: TranslateService,
    private utilService: UtilService,
    private authService: AuthService,
    public stageService: StageLocationService,
  ) { }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
  }

  logout() {
    this.popoverController.dismiss();
    this.authService.logout();
    if (this.userDetail.Picker == 2) {
      this.logoutInsertPick();
    } else if (this.userDetail.Supervisor == 2 && this.userDetail.Loading_Supervisor == 2) {
      this.logoutInsertSup()
    } else if (this.userDetail.Supervisor == 2) {
      this.logoutInsertSup();
    } else if (this.userDetail.Loading_Supervisor == 2) {
      this.logoutInsertLoadingSup();
    } else {
      this.logoutInsertSec();
    }
  }

  logoutInsertPick() {
    const params = {
      userid: this.userDetail.Supervisor_Id,
    };
    this.stageService.logoutInsertPick(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  logoutInsertSup() {
    const params = {
      userid: this.userDetail.Supervisor_Id,
    };
    this.stageService.logoutInsertSup(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  logoutInsertLoadingSup() {
    const params = {
      userid: this.userDetail.Supervisor_Id,
    };
    this.stageService.logoutInsertLoadingSup(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  logoutInsertSec() {
    const params = {
      userid: this.userDetail.Supervisor_Id,
    };
    this.stageService.logoutInsertSec(params).subscribe((res) => {
      if (res.success == true) {
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

}
