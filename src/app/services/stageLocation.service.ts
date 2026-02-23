import { Injectable } from "@angular/core";
import { CommonService } from "./common.service";

@Injectable({
  providedIn: 'root'
})
export class StageLocationService {
  constructor(private commonService: CommonService) {
  }

  tripList(id) {
    return this.commonService.get(`/trip_selection/${id}`);
  }

  stageList(site) {
    return this.commonService.get(`/stage_selection/${site}`);
  }

  productDetail(vehicleCode, id) {
    return this.commonService.get(`/product_detail/${vehicleCode}/${id}`);
  }

  moveToStageLocation(params) {
    return this.commonService.post(`/moveToStage`, params);
  }

  countQty(id) {
    return this.commonService.get(`/countQty/${id}`);
  }

  countTripList(id) {
    return this.commonService.get(`/count_trip_selection/${id}`);
  }

  countPOQty(id) {
    return this.commonService.get(`/countPOQty/${id}`);
  }

  countProductDetail(id) {
    return this.commonService.get(`/countProductDetail/${id}`);
  }

  confirmCount(params) {
    return this.commonService.post('/confirmCount', params);
  }

  loadsReport(params) {
    return this.commonService.post(`/loadsReport`, params);
  }

  LVSList(params) {
    return this.commonService.post('/trip_list', params);
  }

  tripDetail(params) {
    return this.commonService.post('/trip_detail', params);
  }

  tripConfirm(params) {
    return this.commonService.post('/tripConfirm', params);
  }

  confirmPick(params) {
    return this.commonService.post('/confirmPick', params);
  }

  tripFinalize(params) {
    return this.commonService.post('/tripFinalize', params);
  }

  tripFinalizeService(id) {
    return this.commonService.get(`/tripFinalizeService/${id}`);
  }

  finalizePickInsert(params) {
    return this.commonService.post('/finalizePickInsert', params);
  }

  finalizeSupInsert(params) {
    return this.commonService.post('/finalizeSupInsert', params);
  }

  tripSecAuthorize(params) {
    return this.commonService.post('/tripSecAuthorize', params);
  }

  authorizeSecInsert(params) {
    return this.commonService.post('/authorizeSecInsert', params);
  }

  supPallets(params) {
    return this.commonService.post('/supPallets', params);
  }

  supCases(params) {
    return this.commonService.post('/supCases', params);
  }

  tripNotFinalize(params) {
    return this.commonService.post('/tripNotFinalize', params);
  }

  tripNotFinalizeConfirm(params) {
    return this.commonService.post('/tripNotFinalizeConfirm', params);
  }

  notAuthorizeSecInsert(params) {
    return this.commonService.post('/notAuthorizeSecInsert', params);
  }

  tripLocation(site) {
    return this.commonService.get(`/trip_location/${site}`);
  }

  stageLocation(site) {
    return this.commonService.get(`/stage_location/${site}`);
  }

  tripDrop(id) {
    return this.commonService.get(`/trip_drop/${id}`);
  }

  stopPick(id) {
    return this.commonService.get(`/stop_pick/${id}`);
  }

  stopPickInsert(params) {
    return this.commonService.post(`/stop_Pick_Insert`, params);
  }

  supConfirmInsert(params) {
    return this.commonService.post('/confirmSupInsert', params);
  }

  supConfirmInsertLast(params) {
    return this.commonService.post('/confirmSupInsertLast', params);
  }

  pickConfirmInsert(params) {
    return this.commonService.post('/confirmPickInsert', params);
  }

  pickConfirmInsertLast(params) {
    return this.commonService.post('/confirmPickInsertLast', params);
  }

  loginInsertPick(params) {
    return this.commonService.post(`/loginInsertPick`, params);
  }

  loginInsertSup(params) {
    return this.commonService.post(`/loginInsertSup`, params);
  }

  loginInsertLoadingSup(params) {
    return this.commonService.post(`/loginInsertLoadingSup`, params);
  }

  loginInsertSec(params) {
    return this.commonService.post(`/loginInsertSec`, params);
  }

  logoutInsertPick(params) {
    return this.commonService.post(`/logoutInsertPick`, params);
  }

  logoutInsertSup(params) {
    return this.commonService.post(`/logoutInsertSup`, params);
  }

  logoutInsertLoadingSup(params) {
    return this.commonService.post(`/logoutInsertLoadingSup`, params);
  }

  logoutInsertSec(params) {
    return this.commonService.post(`/logoutInsertSec`, params);
  }

}


