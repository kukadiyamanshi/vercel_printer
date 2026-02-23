import { Router } from '@angular/router';
import { Component, OnInit, ViewChild } from '@angular/core';

import { PopoverController, NavController } from '@ionic/angular';

import { ActionPopoverComponent } from './action-popover/action-popover.component';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { StageLocationService } from '../services/stageLocation.service';
import { UtilService } from '../services/util.service';
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit {
  @ViewChild('popover') popover;
  isOpen = false;
  userDetail;
  imageurl;
  constructor(
    private router: Router,
    private navController: NavController,
    private domSanitizer: DomSanitizer,
    public popoverController: PopoverController,
    public stageService: StageLocationService,
    public utilService: UtilService) {
  }

  ngOnInit() {


  }

  ionViewWillEnter() {
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
    if (this.userDetail.Images && this.userDetail.Images.data) {
      const typedArray = new Uint8Array(this.userDetail.Images.data);
      if (typedArray.length && typedArray.length <= 100000) {
        const stringChar = String.fromCharCode.apply(null, typedArray);
        const base64String = btoa(stringChar);
        this.imageurl = this.domSanitizer.bypassSecurityTrustUrl('data:image/jpg;base64, ' + base64String);
        this.userDetail.Images = this.imageurl;
      } else {
        this.userDetail.Images = 'assets/icons/avatar.png';
      }
    } else {
      this.userDetail.Images = 'assets/icons/avatar.png';
    }
  }

  changeDashboardPickup() {
    this.router.navigate(['/pickup']);
  }

  changeDashboardLoad(type) {
    this.router.navigate(['/loads'], { queryParams: { type } });
  }

  async dashboardMenu(event) {
    const popover = await this.popoverController.create({
      component: ActionPopoverComponent,
      event: event,
      translucent: false,
    });
    await popover.present();
  }
}
