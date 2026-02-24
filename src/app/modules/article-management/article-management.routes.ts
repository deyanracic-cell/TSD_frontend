import { ArticleListComponent } from './components/article-list/article-list.component';
import { ManageArticleComponent } from './components/manage-article/manage-article.component';
export const ArticleManagementRoutes = [
  {
    path: '',
    component: ArticleListComponent
  },
  {
    path: 'main',
    component: ArticleListComponent
  },
  {
    path: 'manage',
    component: ManageArticleComponent
  }
];
