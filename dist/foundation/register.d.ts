import { UecaMessage } from './messages';
import { AnyRoute } from './routeTypes';
interface Register {
}
type RegisteredMessage = UecaMessage & (Register extends {
    message: infer M;
} ? M : unknown);
type RegisteredRoute = Register extends {
    route: infer R;
} ? R : AnyRoute;
type RegisteredStorageKey = Register extends {
    storageKey: infer K;
} ? K : string;
type RegisteredThemeId = "ueca-light" | "ueca-dark" | (Register extends {
    themeId: infer T;
} ? T : never);
type RegisteredIconName = Register extends {
    iconName: infer N;
} ? N : never;
export type { Register, RegisteredMessage, RegisteredRoute, RegisteredStorageKey, RegisteredThemeId, RegisteredIconName };
