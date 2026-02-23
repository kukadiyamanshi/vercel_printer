import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalController, NavParams } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { StageLocationService } from 'src/app/services/stageLocation.service';
import { UtilService } from 'src/app/services/util.service';

@Component({
  selector: 'app-add-notes',
  templateUrl: './add-notes.component.html',
  styleUrls: ['./add-notes.component.scss'],
})
export class AddNotesComponent implements OnInit {
  note: string = '';
  notePageData;
  routeNumber: any;
  routes: any;
  userDetail: any;
  tripDetailComment: any;
  constructor(
    private modalController: ModalController,
    private params: NavParams,
        private router: Router,
        private stageService: StageLocationService,
        private utilService: UtilService,
        private route: ActivatedRoute,
        private translateService: TranslateService,
  ) {
    this.userDetail = JSON.parse(localStorage.getItem('userDetail') as any);
    this.tripDetailComment = JSON.parse(localStorage.getItem('tripDetailSecurity') as any);
    this.notePageData = params.get('notePageData');
    if (this.notePageData) {
      this.note = this.notePageData;
    }
    this.routeNumber = params.get('routeNumber');
    if (this.routeNumber) {
      this.routes = this.routeNumber;
    }
  }

  ngOnInit() {
    this.note  = this.tripDetailComment.Sec_Comments
  }

  save() {
    this.utilService.showLoading();
    const params = {
      Route_No: this.routeNumber,
      userid: this.userDetail.Supervisor_Id,
      Comment: this.note,
    };
    this.stageService.tripNotFinalizeConfirm(params).subscribe((res) => {
      this.utilService.dismissLoading();
      if (res.success == true) {
        this.router.navigate(['/pickup']);
        this.closeModal()
        localStorage.removeItem('tripDetailSecurity');
      } else {
        this.utilService.showToastError('Something went wrong');
      }
    });
  }

  closeModal() {
    this.modalController.dismiss(this.note);
  }
}
