import { apiPath } from '../publicPath';
import { productName } from './meta';

document.title = productName;

const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]') ?? document.createElement('link');
favicon.rel = 'icon';
favicon.type = 'image/svg+xml';
favicon.href = apiPath('/brand/mark.svg');
if (favicon.parentElement === null) {
  document.head.appendChild(favicon);
}
