import type { RegisteredIconName } from "ueca-react-components";
import {
    AccountIcon, AddCircleIcon, AddIcon, AngleDownIcon, AngleUpIcon, ArrowLeftIcon, ArrowRightIcon,
    CalendarIcon, CancelIcon, ChartIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon,
    ChevronUpIcon, ClipboardIcon, ClockIcon, CloseIcon, DatabaseIcon, DeleteIcon, DocumentIcon,
    DownloadIcon, EditIcon, EmailIcon, ErrorCircleIcon, ExportFileIcon, EyeIcon, EyeSlashIcon,
    FaceBlankIcon, FaceFrownIcon, FaceMehIcon, FaceSmileIcon, FilterIcon,
    FolderIcon, GridIcon, HeartIcon, HelpIcon, HomeIcon, GlyphProps, InfoCircleIcon, LayoutIcon, ListIcon,
    LockIcon, LogoutIcon, MenuCollapseIcon, MenuIcon, MicrophoneIcon, MoonIcon, MoreIcon, PrintIcon, RefreshIcon,
    SearchIcon, SecurityIcon, SettingsIcon, SortDownIcon, SortIcon, SortUpIcon, SuccessCircleIcon, SunIcon, TableIcon, ThemeIcon,
    UploadIcon, UserIcon, WarningIcon, WebsiteIcon
} from "./icons";

// ============================================================================
// Icon registry — one name, the source decided here.
//
// Call sites name a ROLE ("delete", "refresh"), never a glyph. Swapping one drawing for another,
// or for an image the server supplies, is then an edit HERE and nothing else changes — the same
// reasoning that keeps colour in themes.css rather than in components.
//
// Two source kinds:
//   svg — a React component from icons.tsx. Monochrome, recolours via currentColor.
//   url — an image. NOT monochrome: it cannot be recoloured, and `Icon` ignores `color` for it.
//         Included so the shape is right for server-supplied icons; a remote source is async and
//         will need `Icon` promoted from a plain function to a UECA component holding load/error
//         state. The public API below does not change when that happens.
// ============================================================================

type IconSource =
    | { kind: "svg"; component: (props?: GlyphProps) => React.ReactNode }
    | { kind: "url"; src: string; alt?: string };

// Roles, grouped by what they are for rather than by what they look like.
const ICONS = {
    // Navigation / chrome
    home: { kind: "svg", component: HomeIcon },
    layout: { kind: "svg", component: LayoutIcon },
    grid: { kind: "svg", component: GridIcon },
    list: { kind: "svg", component: ListIcon },
    menu: { kind: "svg", component: MenuIcon },
    menuCollapse: { kind: "svg", component: MenuCollapseIcon },
    chevronUp: { kind: "svg", component: ChevronUpIcon },
    chevronDown: { kind: "svg", component: ChevronDownIcon },
    chevronLeft: { kind: "svg", component: ChevronLeftIcon },
    chevronRight: { kind: "svg", component: ChevronRightIcon },
    // The DROPDOWN caret — a role of its own, not a second use of the chevrons above: a menu
    // trigger's caret is smaller and lighter than a navigation chevron. Same direction, different
    // job, so they must not collapse into one role.
    angleUp: { kind: "svg", component: AngleUpIcon },
    angleDown: { kind: "svg", component: AngleDownIcon },
    arrowLeft: { kind: "svg", component: ArrowLeftIcon },
    arrowRight: { kind: "svg", component: ArrowRightIcon },
    sort: { kind: "svg", component: SortIcon },
    // A table header's sorted column: one arrow of the sort pair, in its place in the pair. Not the
    // chevrons, which a sorted column borrowed: a different shape from the pair beside it, and a
    // wedge too small to find.
    sortUp: { kind: "svg", component: SortUpIcon },
    sortDown: { kind: "svg", component: SortDownIcon },
    more: { kind: "svg", component: MoreIcon },

    // Record actions
    add: { kind: "svg", component: AddIcon },
    addCircle: { kind: "svg", component: AddCircleIcon },
    edit: { kind: "svg", component: EditIcon },
    delete: { kind: "svg", component: DeleteIcon },
    save: { kind: "svg", component: CheckIcon },
    // same glyph as "save": the selected-menu-row checkmark role
    check: { kind: "svg", component: CheckIcon },
    cancel: { kind: "svg", component: CancelIcon },
    refresh: { kind: "svg", component: RefreshIcon },
    close: { kind: "svg", component: CloseIcon },
    copy: { kind: "svg", component: ClipboardIcon },
    print: { kind: "svg", component: PrintIcon },
    exportFile: { kind: "svg", component: ExportFileIcon },
    download: { kind: "svg", component: DownloadIcon },
    upload: { kind: "svg", component: UploadIcon },
    filter: { kind: "svg", component: FilterIcon },
    search: { kind: "svg", component: SearchIcon },
    // Speech into a text box: the Dictate button beside a message or a note.
    dictate: { kind: "svg", component: MicrophoneIcon },
    logout: { kind: "svg", component: LogoutIcon },

    // Status
    success: { kind: "svg", component: SuccessCircleIcon },
    info: { kind: "svg", component: InfoCircleIcon },
    // The help affordance beside a field label — a distinct ROLE from the `info` status icon an
    // alert wears, even though it draws the same glyph today. Keeping them apart is what lets one
    // change without the other.
    infoHint: { kind: "svg", component: InfoCircleIcon },
    warning: { kind: "svg", component: WarningIcon },
    error: { kind: "svg", component: ErrorCircleIcon },
    help: { kind: "svg", component: HelpIcon },

    // People and security
    user: { kind: "svg", component: UserIcon },
    account: { kind: "svg", component: AccountIcon },
    security: { kind: "svg", component: SecurityIcon },
    lock: { kind: "svg", component: LockIcon },
    eye: { kind: "svg", component: EyeIcon },
    eyeSlash: { kind: "svg", component: EyeSlashIcon },

    // Content and data
    settings: { kind: "svg", component: SettingsIcon },
    folder: { kind: "svg", component: FolderIcon },
    document: { kind: "svg", component: DocumentIcon },
    database: { kind: "svg", component: DatabaseIcon },
    table: { kind: "svg", component: TableIcon },
    calendar: { kind: "svg", component: CalendarIcon },
    // A role of its own beside `calendar`: a field that edits a clock says so with a clock, and
    // the two are swapped between by the picker's `mode`.
    clock: { kind: "svg", component: ClockIcon },
    chart: { kind: "svg", component: ChartIcon },
    email: { kind: "svg", component: EmailIcon },
    website: { kind: "svg", component: WebsiteIcon },
    favorite: { kind: "svg", component: HeartIcon },

    // Appearance
    theme: { kind: "svg", component: ThemeIcon },
    lightMode: { kind: "svg", component: SunIcon },
    darkMode: { kind: "svg", component: MoonIcon },

    // Health, as a face whose shape changes with the state (HealthIndicator)
    healthOk: { kind: "svg", component: FaceSmileIcon },
    healthWarning: { kind: "svg", component: FaceMehIcon },
    healthCritical: { kind: "svg", component: FaceFrownIcon },
    healthUnknown: { kind: "svg", component: FaceBlankIcon }
} as const satisfies Record<string, IconSource>;

// A role: one of the package's, or one the app added (registered as Register["iconName"]).
type IconName = keyof typeof ICONS | RegisteredIconName;

// The roles an app has added or redrawn, consulted before the package's own.
//
// Module state, deliberately, like the overlay stack: the registry is configuration the app sets
// once at startup, read synchronously by Icon and never observed. Registering after something
// has rendered changes nothing already on screen - Icon is a plain function, not a UECA model.
const _registered: Partial<Record<IconName, IconSource>> = {};

// Adds roles, or gives one of the package's roles a different source, for the whole app:
//
//     registerIcons({ rocket: { kind: "svg", component: RocketIcon }, delete: { kind: "svg", component: BinIcon } });
//
// Returns a function that puts back what was there before - for tests, and for code that
// registers icons for a while.
function registerIcons(icons: Partial<Record<IconName, IconSource>>): () => void {
    const previous = Object.fromEntries(Object.keys(icons).map((name) => [name, _registered[name as IconName]]));
    Object.assign(_registered, icons);
    return () => {
        for (const [name, source] of Object.entries(previous)) {
            if (source) {
                _registered[name as IconName] = source;
            } else {
                delete _registered[name as IconName];
            }
        }
    };
}

function getIconSource(name: IconName): IconSource {
    return _registered[name] ?? (ICONS as Record<string, IconSource>)[name];
}

// Every role there is: the package's, then the app's additions.
function iconNames(): IconName[] {
    return [...new Set([...Object.keys(ICONS), ...Object.keys(_registered)])] as IconName[];
}

export { IconSource, IconName, ICONS, registerIcons, getIconSource, iconNames };
