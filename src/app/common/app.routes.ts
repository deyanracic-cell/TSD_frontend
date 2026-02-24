import { Routes, RouterModule } from "@angular/router";
import { ModuleWithProviders } from "@angular/core";

import { LaborerUrls } from "./laborer-urls";
import { NeedActivationGuardService } from "../modules/shared/services/check-activation-guard.service";
import { PageNotFoundComponent } from "../modules/page-not-found/components/page-not-found/page-not-found.component";
import { RestServiceErrorComponent } from "../modules/page-not-found/components/rest-service-error/rest-service-error.component";

const appRoutes: Routes = [
  {
    path: "",
    loadChildren: "./modules/default/default.module#DefaultModule",
  },
  {
    path: "login",
    loadChildren: "./modules/login/login.module#LoginModule",
  },
  {
    path: "merchandiser",
    loadChildren:
      "./modules/merchandiser-control/merchandiser-control.module#MerchandiserControlModule",
  },
  {
    path:"productionrelease",
    loadChildren:"./modules/workshop-accounting/workshop-accounting.module#WorkshopAccountingModule"
  },
  {
    path: "buyerinfo",
    loadChildren: "./modules/buyer-info/buyer-info.module#BuyerInfoModule",
  },

  {
    path: "picking",
    // loadChildren: './modules/picking-goods/picking-goods.module#PickingGoodsModule',
    loadChildren:
      "./modules/picking-goods-api/picking-goods-api.module#PickingGoodsApiModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "inventory",
    loadChildren: "./modules/inventory/inventory.module#InventoryModule",
  },
  {
    path: "salereport",
    loadChildren:
      "./modules/sales-report/sales-report.module#SalesReportModule",
  },
  {
    path: "disprices",
    loadChildren:
      "./modules/price-control/price-control.module#PriceControlModule",
  },
  {
    path: "palletinventory",
    loadChildren:
      "./modules/pallet-inventory/pallet-inventory.module#PalletInventoryModule",
  },
  {
    path: "palletconsist",
    loadChildren:
      "./modules/pallet-consist/pallet-consist.module#PalletConsistModule",
  },
  {
    path: "receiptrecalculation",
    loadChildren:
      "./modules/receipt-reconciliation/receipt-reconciliation.module#ReceiptReconciliationModule",
  },
  {
    path: "mp",
    loadChildren: "./modules/site-info/site-info.module#SiteInfoModule",
  },
  {
    path: "pall",
    loadChildren:
      "./modules/work-with-pallet/work-with-pallet.module#WorkWithPalletModule",
  },
  {
    path: "palletmove",
    loadChildren: "./modules/pallet-move/pallet-move.module#PalletMoveModule",
  },
  {
    path: "alcoinventory",
    loadChildren:
      "./modules/alcohol-inventory/alcohol-inventory.module#AlcoholInventoryModule",
  },
  {
    path: "freepallet",
    loadChildren: "./modules/acceptance/acceptance.module#AcceptanceModule",
  },
  {
    path: "waresinfo",
    // loadChildren:  './modules/new-wares-info/wares-info.module#WaresInfoModule'  // новый
    loadChildren: "./modules/wares-info/wares-info.module#WaresInfoModule",
  },
  {
    path: "cashboxcheck",
    loadChildren: "./modules/cashbox/cashbox.module#CashboxModule",
  },
  {
    path: "gatequeue",
    loadChildren: "./modules/gate-queue/gate-queue.module#GateQueueModule",
  },
  {
    path: "gateman",
    loadChildren: "./modules/gate-man/gate-man.module#GateManModule",
  },
  {
    path: "menu",
    loadChildren: "./modules/menu/menu.module#MenuModule",
  },
  {
    path: "azparams",
    loadChildren: "./modules/az-params/az-params.module#AzParamsModule",
  },
  {
    path: "recyclingbase",
    loadChildren:
      "./modules/recycling-base/recycling-base.module#RecyclingBaseModule",
  },
  // {
  //   path: 'closesession',
  //   loadChildren: './modules/close-session/close-session.module#CloseSessionModule'
  // },
  {
    path: "default",
    loadChildren:
      "./modules/old-base-document/old-base-document.module#OldBaseDocumentModule",
  },
  {
    path: "buyerinfo",
    loadChildren: "./modules/buyer-info/buyer-info.module#BuyerInfoModule",
  },
  {
    path: "employees",
    loadChildren:
      "./modules/workers-tracking/workers-tracking.module#WorkersTrackingModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "employeesold",
    loadChildren:
      "./modules/workers-tracking-old/workers-tracking-old.module#WorkersTrackingOldModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "shopreport",
    loadChildren: "./modules/shop-report/shop-report.module#ShopReportModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "capacity",
    loadChildren:
      "./modules/storage-capacity/storage-capacity.module#StorageCapacityModule",
  },
  {
    path: "internetshop",
    loadChildren: "./modules/soft-checks/soft-checks.module#SoftChecksModule",
  },
  {
    path: "palletinventorynew",
    loadChildren:
      "./modules/complicated-inventory/complicated-inventory.module#ComplicatedInventoryModule",
  },
  {
    path: "artmanagement",
    loadChildren:
      "./modules/article-management/article-management.module#ArticleManagementModule",
  },
  {
    path: "privatemark",
    loadChildren:
      "./modules/private-trade-mark/private-trade-mark.module#PrivateTradeMarkModule",
  },
  {
    path: "messagespvs",
    loadChildren:
      "./modules/message-spvs/message-spvs.module#MessageSpvsModule",
  },
  {
    path: "complicatedinv",
    loadChildren:
      "./modules/complicated-inventory/complicated-inventory.module#ComplicatedInventoryModule",
  },
  {
    path: "production",
    loadChildren: "./modules/production/production.module#ProductionModule",
  },
  {
    path: "productionmercury",
    loadChildren:
      "./modules/production-mercury/production-mercury.module#ProductionMercuryModule",
  },
  {
    path: "ishopselect",
    loadChildren:
      "./modules/ishop-orders-collecting/ishop-orders-collecting.module#IshopOrdersCollectingModule",
  },
  {
    path: "ishopboxes",
    loadChildren:
      "./modules/ishop-orders-boxes/ishop-orders-boxes.module#IshopOrdersBoxesModule",
  },
  {
    path: "ishoppreparing",
    loadChildren:
      "./modules/ishop-orders-preparing/ishop-orders-preparing.module#IshopOrdersPreparingModule",
  },
  {
    path: "ishopmanagement",
    loadChildren:
      "./modules/ishop-orders-management/ishop-orders-management.module#IshopOrdersManagementModule",
  },
  {
    path: "ishopzones",
    loadChildren:
      "./modules/ishop-zone-management/ishop-zone-management.module#IshopZoneManagementModule",
  },
  {
    path: "palletlabelprint",
    loadChildren:
      "./modules/palletprinting/palletprinting.module#PalletPrintingModule",
  },
  {
    path: "couponvalidation",
    loadChildren:
      "./modules/coupon-validation/coupon-validation.module#CouponValidationModule",
  },
  {
    path: "replenishment",
    loadChildren:
      "./modules/replenishment/replenishment.module#ReplenishmentModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "receiptwares",
    loadChildren:
      "./modules/alcohol-acceptance/alcohol-acceptance.module#AlcoholAcceptanceModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "boxfilling",
    loadChildren:
      "./modules/box-management/box-management.module#BoxManagementModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "recheck-box",
    loadChildren: "./modules/recheck-box/recheck-box.module#RecheckBoxModule",
    // canActivate: [NeedActivationGuardService],
  },
  {
    path: "shipmentcontrol",
    loadChildren:
      "./modules/shipmentcontrol/shipmentcontrol.module#ShipmentcontrolModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "soft-cheque",
    loadChildren:
      "./modules/soft-cheque-generation/soft-cheque-generation.module#SoftChequeGenerationModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "softchequeprint",
    loadChildren:
      "./modules/soft-cheque-print/soft-cheque-print.module#SoftChequePrintModule",
    // canActivate: [NeedActivationGuardService],
  },
  {
    path: "barcodeinfo",
    loadChildren:
      "./modules/alcohol-info/alcohol-info.module#AlcoholInfoModule",
  },
  {
    path: "shipmentpallet",
    loadChildren:
      "./modules/shipment-pallet/shipment-pallet.module#ShipmentPalletModule",
  },
  {
    path: "extractshipmentcontrol",
    loadChildren:
      "./modules/extractshipmentcontrol/extractshipmentcontrol.module#ExtractshipmentcontrolModule",
  },
  {
    path: "reconcextractedpositions",
    loadChildren:
      "./modules/position-reconciliation/position-reconciliation.module#PositionReconciliationModule",
    canActivate: [NeedActivationGuardService],
  },
  {
    path: "printpricetag",
    loadChildren:
      "./modules/print-price-tag/print-price-tag.module#PrintPriceTagModule",
  },
  {
    path: "internalmoveproduction",
    loadChildren: "./modules/moving/moving.module#MovingModule",
  },
  {
    path: "mbcorrection",
    loadChildren: "./modules/correction/correction.module#CorrectionModule",
  },
  {
    path: "ebcorrection",
    loadChildren: "./modules/correction/correction.module#CorrectionModule",
  },
  {
    path: "movingfromstorage",
    loadChildren:
      "./modules/moving-warehouse-workshop/moving-warehouse-workshop.module#MovingWarehouseWorkshopModule",
  },
  {
    path: "receipt",
    loadChildren:
      "./modules/receipt-wares/receipt-wares.module#ReceiptWaresModule",
  },
  {
    path: "catering",
    loadChildren: "./modules/catering/catering.module#CateringModule",
  },
  {
    path: "writeoffmarks",
    loadChildren:
      "./modules/write-off-marks/write-off-marks.module#WriteOffMarksModule",
  },
  {
    path: "connecttap",
    loadChildren:
      "./modules/staging-kegs/staging-kegs.module#StagingKegsModule",
  },
  {
    path: "draftbeersale",
    loadChildren:
      "./modules/draft-beer-sale/draft-beer-sale.module#DraftBeerSaleModule",
  },
  {
    path: 'kegsreport',
    loadChildren:
      './modules/kegs-report/kegs-report.module#KegsReportModule',
  },
  {
    path: 'ishopreturns',
    loadChildren: './modules/ishop-orders-returns/ishop-orders-returns.module#IshopOrdersReturnsModule'
  },
  {
    path: 'simpleinventory',
    loadChildren:
      './modules/simple-inventory/simple-inventory.module#SimpleInventoryModule',
  },
  {
    path: 'outsourcingapplication',
    loadChildren:
      './modules/outsourcing-application/outsourcing-application.module#OutsourcingApplicationModule',
  },
  {
    path: 'ishopediting',
    loadChildren:
      './modules/ishop-orders-editing/ishop-orders-editing.module#IshopOrdersEditingModule',
  },
  {
    path: 'revaluationsecondgrade',
    loadChildren:
      './modules/markdown-second-grade/markdown-second-grade.module#MarkdownSecondGradeModule',
  },


  ...LaborerUrls,
  {
    path: "504",
    component: RestServiceErrorComponent,
  },

  // Это должно быть всегда в самом конце
  {
    path: "**",
    component: PageNotFoundComponent,
  },
];

// export const routing: ModuleWithProviders = RouterModule.forRoot(appRoutes, {useHash: true});
export const routing: ModuleWithProviders = RouterModule.forRoot(appRoutes);
