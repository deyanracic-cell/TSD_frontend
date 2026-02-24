import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArticleListComponent } from './components/article-list/article-list.component';
import { SharedModule } from '../shared/shared.module';
import { RouterModule } from '@angular/router';
import { ArticleManagementRoutes } from './article-management.routes';
import { ArticleMenuComponent } from './components/article-menu/article-menu.component';
import { ArticleInputComponent } from './components/article-input/article-input.component';
import { FormsModule } from '@angular/forms';
import { ArtManDataService } from './services/art-man-data.service';
import { ManageArticleComponent } from './components/manage-article/manage-article.component';
@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(ArticleManagementRoutes),
    FormsModule,
  ],
  declarations: [
    ArticleListComponent,
    ArticleMenuComponent,
    ArticleInputComponent,
    ManageArticleComponent
  ],
  exports: [
    ArticleMenuComponent
  ],
  providers: [
    ArtManDataService
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ]
})
export class ArticleManagementModule { }
