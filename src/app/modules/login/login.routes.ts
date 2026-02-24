import { LoginComponent } from './components/login/login.component';
import { ProxyComponent } from './components/proxy/proxy.component';

export const LoginRoutes = [
    // {
    //     path: 'login/:qrcode',
    //     component: LoginComponent
    // },
    // {
    //     path: 'login',
    //     component: LoginComponent
    // },
    {
        path: '',
        component: LoginComponent
    },
    {
      path: 'proxy',
      component: ProxyComponent,
    }
];
