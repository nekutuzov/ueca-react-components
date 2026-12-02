import { AnyRoute } from '../index';
declare function decodeURLPart(text: string): string;
declare function routeToURL(route: AnyRoute, baseURL: string, origin?: string): string;
declare function resolveRouteURL(route: AnyRoute, baseURL: string, origin?: string): string;
export { routeToURL, resolveRouteURL, decodeURLPart };
