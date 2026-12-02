import { RegisteredIconName } from '../index';
import { AccountIcon, AddCircleIcon, AddIcon, AngleDownIcon, AngleUpIcon, ArrowLeftIcon, ArrowRightIcon, CalendarIcon, CancelIcon, ChartIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, ClipboardIcon, ClockIcon, CloseIcon, DatabaseIcon, DeleteIcon, DocumentIcon, DownloadIcon, EditIcon, EmailIcon, ErrorCircleIcon, ExportFileIcon, EyeIcon, EyeSlashIcon, FaceBlankIcon, FaceFrownIcon, FaceMehIcon, FaceSmileIcon, FilterIcon, FolderIcon, GridIcon, HeartIcon, HelpIcon, HomeIcon, GlyphProps, InfoCircleIcon, LayoutIcon, ListIcon, LockIcon, LogoutIcon, MenuCollapseIcon, MenuIcon, MicrophoneIcon, MoonIcon, MoreIcon, PrintIcon, RefreshIcon, SearchIcon, SecurityIcon, SettingsIcon, SortDownIcon, SortIcon, SortUpIcon, SuccessCircleIcon, SunIcon, TableIcon, ThemeIcon, UploadIcon, UserIcon, WarningIcon, WebsiteIcon } from './icons';
type IconSource = {
    kind: "svg";
    component: (props?: GlyphProps) => React.ReactNode;
} | {
    kind: "url";
    src: string;
    alt?: string;
};
declare const ICONS: {
    readonly home: {
        readonly kind: "svg";
        readonly component: typeof HomeIcon;
    };
    readonly layout: {
        readonly kind: "svg";
        readonly component: typeof LayoutIcon;
    };
    readonly grid: {
        readonly kind: "svg";
        readonly component: typeof GridIcon;
    };
    readonly list: {
        readonly kind: "svg";
        readonly component: typeof ListIcon;
    };
    readonly menu: {
        readonly kind: "svg";
        readonly component: typeof MenuIcon;
    };
    readonly menuCollapse: {
        readonly kind: "svg";
        readonly component: typeof MenuCollapseIcon;
    };
    readonly chevronUp: {
        readonly kind: "svg";
        readonly component: typeof ChevronUpIcon;
    };
    readonly chevronDown: {
        readonly kind: "svg";
        readonly component: typeof ChevronDownIcon;
    };
    readonly chevronLeft: {
        readonly kind: "svg";
        readonly component: typeof ChevronLeftIcon;
    };
    readonly chevronRight: {
        readonly kind: "svg";
        readonly component: typeof ChevronRightIcon;
    };
    readonly angleUp: {
        readonly kind: "svg";
        readonly component: typeof AngleUpIcon;
    };
    readonly angleDown: {
        readonly kind: "svg";
        readonly component: typeof AngleDownIcon;
    };
    readonly arrowLeft: {
        readonly kind: "svg";
        readonly component: typeof ArrowLeftIcon;
    };
    readonly arrowRight: {
        readonly kind: "svg";
        readonly component: typeof ArrowRightIcon;
    };
    readonly sort: {
        readonly kind: "svg";
        readonly component: typeof SortIcon;
    };
    readonly sortUp: {
        readonly kind: "svg";
        readonly component: typeof SortUpIcon;
    };
    readonly sortDown: {
        readonly kind: "svg";
        readonly component: typeof SortDownIcon;
    };
    readonly more: {
        readonly kind: "svg";
        readonly component: typeof MoreIcon;
    };
    readonly add: {
        readonly kind: "svg";
        readonly component: typeof AddIcon;
    };
    readonly addCircle: {
        readonly kind: "svg";
        readonly component: typeof AddCircleIcon;
    };
    readonly edit: {
        readonly kind: "svg";
        readonly component: typeof EditIcon;
    };
    readonly delete: {
        readonly kind: "svg";
        readonly component: typeof DeleteIcon;
    };
    readonly save: {
        readonly kind: "svg";
        readonly component: typeof CheckIcon;
    };
    readonly check: {
        readonly kind: "svg";
        readonly component: typeof CheckIcon;
    };
    readonly cancel: {
        readonly kind: "svg";
        readonly component: typeof CancelIcon;
    };
    readonly refresh: {
        readonly kind: "svg";
        readonly component: typeof RefreshIcon;
    };
    readonly close: {
        readonly kind: "svg";
        readonly component: typeof CloseIcon;
    };
    readonly copy: {
        readonly kind: "svg";
        readonly component: typeof ClipboardIcon;
    };
    readonly print: {
        readonly kind: "svg";
        readonly component: typeof PrintIcon;
    };
    readonly exportFile: {
        readonly kind: "svg";
        readonly component: typeof ExportFileIcon;
    };
    readonly download: {
        readonly kind: "svg";
        readonly component: typeof DownloadIcon;
    };
    readonly upload: {
        readonly kind: "svg";
        readonly component: typeof UploadIcon;
    };
    readonly filter: {
        readonly kind: "svg";
        readonly component: typeof FilterIcon;
    };
    readonly search: {
        readonly kind: "svg";
        readonly component: typeof SearchIcon;
    };
    readonly dictate: {
        readonly kind: "svg";
        readonly component: typeof MicrophoneIcon;
    };
    readonly logout: {
        readonly kind: "svg";
        readonly component: typeof LogoutIcon;
    };
    readonly success: {
        readonly kind: "svg";
        readonly component: typeof SuccessCircleIcon;
    };
    readonly info: {
        readonly kind: "svg";
        readonly component: typeof InfoCircleIcon;
    };
    readonly infoHint: {
        readonly kind: "svg";
        readonly component: typeof InfoCircleIcon;
    };
    readonly warning: {
        readonly kind: "svg";
        readonly component: typeof WarningIcon;
    };
    readonly error: {
        readonly kind: "svg";
        readonly component: typeof ErrorCircleIcon;
    };
    readonly help: {
        readonly kind: "svg";
        readonly component: typeof HelpIcon;
    };
    readonly user: {
        readonly kind: "svg";
        readonly component: typeof UserIcon;
    };
    readonly account: {
        readonly kind: "svg";
        readonly component: typeof AccountIcon;
    };
    readonly security: {
        readonly kind: "svg";
        readonly component: typeof SecurityIcon;
    };
    readonly lock: {
        readonly kind: "svg";
        readonly component: typeof LockIcon;
    };
    readonly eye: {
        readonly kind: "svg";
        readonly component: typeof EyeIcon;
    };
    readonly eyeSlash: {
        readonly kind: "svg";
        readonly component: typeof EyeSlashIcon;
    };
    readonly settings: {
        readonly kind: "svg";
        readonly component: typeof SettingsIcon;
    };
    readonly folder: {
        readonly kind: "svg";
        readonly component: typeof FolderIcon;
    };
    readonly document: {
        readonly kind: "svg";
        readonly component: typeof DocumentIcon;
    };
    readonly database: {
        readonly kind: "svg";
        readonly component: typeof DatabaseIcon;
    };
    readonly table: {
        readonly kind: "svg";
        readonly component: typeof TableIcon;
    };
    readonly calendar: {
        readonly kind: "svg";
        readonly component: typeof CalendarIcon;
    };
    readonly clock: {
        readonly kind: "svg";
        readonly component: typeof ClockIcon;
    };
    readonly chart: {
        readonly kind: "svg";
        readonly component: typeof ChartIcon;
    };
    readonly email: {
        readonly kind: "svg";
        readonly component: typeof EmailIcon;
    };
    readonly website: {
        readonly kind: "svg";
        readonly component: typeof WebsiteIcon;
    };
    readonly favorite: {
        readonly kind: "svg";
        readonly component: typeof HeartIcon;
    };
    readonly theme: {
        readonly kind: "svg";
        readonly component: typeof ThemeIcon;
    };
    readonly lightMode: {
        readonly kind: "svg";
        readonly component: typeof SunIcon;
    };
    readonly darkMode: {
        readonly kind: "svg";
        readonly component: typeof MoonIcon;
    };
    readonly healthOk: {
        readonly kind: "svg";
        readonly component: typeof FaceSmileIcon;
    };
    readonly healthWarning: {
        readonly kind: "svg";
        readonly component: typeof FaceMehIcon;
    };
    readonly healthCritical: {
        readonly kind: "svg";
        readonly component: typeof FaceFrownIcon;
    };
    readonly healthUnknown: {
        readonly kind: "svg";
        readonly component: typeof FaceBlankIcon;
    };
};
type IconName = keyof typeof ICONS | RegisteredIconName;
declare function registerIcons(icons: Partial<Record<IconName, IconSource>>): () => void;
declare function getIconSource(name: IconName): IconSource;
declare function iconNames(): IconName[];
export { IconSource, IconName, ICONS, registerIcons, getIconSource, iconNames };
