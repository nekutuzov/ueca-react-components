import { FaceBlankIcon, FaceFrownIcon, FaceMehIcon, FaceSmileIcon, MoonIcon, SunIcon, ThemeIcon, HeartIcon, WebsiteIcon, EmailIcon, ChartIcon, ClockIcon, CalendarIcon, TableIcon, DatabaseIcon, DocumentIcon, FolderIcon, SettingsIcon, EyeSlashIcon, EyeIcon, LockIcon, SecurityIcon, AccountIcon, UserIcon, HelpIcon, ErrorCircleIcon, WarningIcon, InfoCircleIcon, SuccessCircleIcon, LogoutIcon, MicrophoneIcon, SearchIcon, FilterIcon, UploadIcon, DownloadIcon, ExportFileIcon, PrintIcon, ClipboardIcon, CloseIcon, RefreshIcon, CancelIcon, CheckIcon, DeleteIcon, EditIcon, AddCircleIcon, AddIcon, MoreIcon, SortDownIcon, SortUpIcon, SortIcon, ArrowRightIcon, ArrowLeftIcon, AngleDownIcon, AngleUpIcon, ChevronRightIcon, ChevronLeftIcon, ChevronDownIcon, ChevronUpIcon, MenuCollapseIcon, MenuIcon, ListIcon, GridIcon, LayoutIcon, HomeIcon } from "./icons.js";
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
};
const _registered = {};
function registerIcons(icons) {
  const previous = Object.fromEntries(Object.keys(icons).map((name) => [name, _registered[name]]));
  Object.assign(_registered, icons);
  return () => {
    for (const [name, source] of Object.entries(previous)) {
      if (source) {
        _registered[name] = source;
      } else {
        delete _registered[name];
      }
    }
  };
}
function getIconSource(name) {
  return _registered[name] ?? ICONS[name];
}
function iconNames() {
  return [.../* @__PURE__ */ new Set([...Object.keys(ICONS), ...Object.keys(_registered)])];
}
export {
  ICONS,
  getIconSource,
  iconNames,
  registerIcons
};
//# sourceMappingURL=iconRegistry.js.map
