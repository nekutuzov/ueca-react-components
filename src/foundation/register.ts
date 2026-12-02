import type { UecaMessage } from "./messages";
import type { AnyRoute } from "./routeTypes";

// How an app tells the package about its own types. The app augments this interface once:
//
//     declare module "ueca-react-components" {
//         interface Register {
//             message: AppMessage;        // its own bus messages (the library's are always included)
//             route: AppRoute;            // the union of its route tables
//             storageKey: AppStorageKey;  // the keys it keeps in localStorage
//             themeId: "acme";            // themes it adds beside ueca-light / ueca-dark
//             iconName: "rocket";         // icon roles it adds with registerIcons
//         }
//     }
//
// Every field is optional. The base chain, the bus, NavLink, goToRoute, Icon and the services all
// read their types from here, so the app gets its own messages and routes checked without
// writing a base chain of its own.
//
// Anything exported whose type is built from these must carry an explicit annotation: an inferred
// type is resolved while the PACKAGE builds, when this interface is still empty, and the
// declaration file would freeze it to the library-only type.
interface Register { }

// Every message on the bus: the library's own, plus the app's.
type RegisteredMessage = UecaMessage & (Register extends { message: infer M } ? M : unknown);

// The app's routes. Until it registers some, any route object type-checks.
type RegisteredRoute = Register extends { route: infer R } ? R : AnyRoute;

// The app's localStorage keys. Until it registers some, any string.
type RegisteredStorageKey = Register extends { storageKey: infer K } ? K : string;

// The two themes the package ships, plus the app's own.
type RegisteredThemeId = "ueca-light" | "ueca-dark" | (Register extends { themeId: infer T } ? T : never);

// Icon roles the app adds with registerIcons, beside the package's own.
type RegisteredIconName = Register extends { iconName: infer N } ? N : never;

export type {
    Register, RegisteredMessage, RegisteredRoute, RegisteredStorageKey, RegisteredThemeId, RegisteredIconName
};
