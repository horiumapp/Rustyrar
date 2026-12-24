import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Archive,
  Check,
  ChevronRight,
  Folder,
  HardDrive,
  Star,
  Trash2,
} from "lucide-react";
import { basename } from "@/lib/format";
import { type Locale, useI18n } from "@/lib/i18n";
import type { DensityMode, DiskItem, ThemeMode } from "@/types/archive";

export interface FavoriteItem {
  path: string;
  name: string;
  kind: "archive" | "disk";
}

interface MenuBarProps {
  hasArchive: boolean;
  hasLocation: boolean;
  canCopySelected: boolean;
  drives: DiskItem[];
  recentArchives: string[];
  favorites: FavoriteItem[];
  theme: ThemeMode;
  density: DensityMode;
  sidebarVisible: boolean;
  onToggleSidebar: () => void;
  onOpenArchiveDialog: () => void;
  onOpenCreateDialog: () => void;
  onSelectDrive: (path: string) => void;
  onSetPassword: () => void;
  onCopySelectedPaths: () => void;
  onSelectAll: () => void;
  onInvertSelection: () => void;
  onExit: () => void;
  onExtractCustom: () => void;
  onExtractHere: () => void;
  onTestArchive: () => void;
  onTogglePreview: () => void;
  onFocusSearch: () => void;
  onShowInfo: () => void;
  onOpenCurrentInExplorer: () => void;
  onOpenRecentArchive: (path: string) => void;
  onClearHistory: () => void;
  onAddToFavorites: () => void;
  onOpenFavorite: (fav: FavoriteItem) => void;
  onRemoveFavorite: (path: string) => void;
  onClearFavorites: () => void;
  onThemeChange: (theme: ThemeMode) => void;
  onDensityChange: (density: DensityMode) => void;
  onOpenSettings: () => void;
  onCheckUpdates: () => void;
}

const CONTENT_CLS =
  "z-50 min-w-[230px] rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-overlay)] p-1 text-foreground shadow-[var(--rr-elev-menu)] select-none";

const ITEM_CLS =
  "flex h-[28px] cursor-pointer items-center justify-between gap-4 rounded-[var(--rr-r-4)] px-2.5 text-[12.5px] outline-none select-none data-[highlighted]:bg-[var(--rr-wash-strong)] data-[disabled]:pointer-events-none data-[disabled]:opacity-40";

const SUB_TRIGGER_CLS =
  "flex h-[28px] cursor-pointer items-center justify-between gap-3 rounded-[var(--rr-r-4)] px-2.5 text-[12.5px] outline-none select-none data-[highlighted]:bg-[var(--rr-wash-strong)] data-[state=open]:bg-[var(--rr-wash-strong)]";

export function MenuBar({
  hasArchive,
  hasLocation,
  canCopySelected,
  drives,
  recentArchives,
  favorites,
  theme,
  density,
  sidebarVisible,
  onToggleSidebar,
  onOpenArchiveDialog,
  onOpenCreateDialog,
  onSelectDrive,
  onSetPassword,
  onCopySelectedPaths,
  onSelectAll,
  onInvertSelection,
  onExit,
  onExtractCustom,
  onExtractHere,
  onTestArchive,
  onTogglePreview,
  onFocusSearch,
  onShowInfo,
  onOpenCurrentInExplorer,
  onOpenRecentArchive,
  onClearHistory,
  onAddToFavorites,
  onOpenFavorite,
  onRemoveFavorite,
  onClearFavorites,
  onThemeChange,
  onDensityChange,
  onOpenSettings,
  onCheckUpdates,
}: MenuBarProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <nav
      aria-label="Menu bar"
      className="flex h-7 shrink-0 items-center gap-0.5 border-b border-[var(--rr-line)] bg-[var(--rr-frame)] px-2 select-none"
    >
      {/* File */}
      <DropdownMenu.Root>
        <MenuTrigger label={t.menuFile} />
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={2} className={CONTENT_CLS}>
            <MenuItem label={t.openArchive} shortcut="Ctrl+O" onSelect={onOpenArchiveDialog} />
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className={SUB_TRIGGER_CLS}>
                <span>{t.changeDrive}</span>
                <ChevronRight className="size-3.5 text-[var(--rr-text-subtle)]" />
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent sideOffset={4} className={CONTENT_CLS}>
                  {drives.map((d) => (
                    <DropdownMenu.Item
                      key={d.path}
                      onSelect={() => onSelectDrive(d.path)}
                      className={ITEM_CLS}
                    >
                      <span className="flex items-center gap-2">
                        <HardDrive className="size-3.5 text-[var(--rr-text-muted)]" />
                        <span>
                          {t.localDrive} {d.name}
                        </span>
                      </span>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>
            <MenuItem
              label={t.setPassword}
              shortcut="Ctrl+P"
              disabled={!hasArchive}
              onSelect={onSetPassword}
            />
            <MenuSep />
            <MenuItem
              label={t.copyFullNames}
              shortcut="Ctrl+C"
              disabled={!canCopySelected}
              onSelect={onCopySelectedPaths}
            />
            <MenuSep />
            <MenuItem
              label={t.selectAll}
              shortcut="Ctrl+A"
              disabled={!hasLocation}
              onSelect={onSelectAll}
            />
            <MenuItem
              label={t.invertSelection}
              disabled={!hasLocation}
              onSelect={onInvertSelection}
            />
            <MenuSep />
            <MenuItem label={t.exitApp} onSelect={onExit} />
            {recentArchives.length > 0 ? (
              <>
                <MenuSep />
                {recentArchives.slice(0, 4).map((p, idx) => (
                  <DropdownMenu.Item
                    key={p}
                    onSelect={() => onOpenRecentArchive(p)}
                    className={ITEM_CLS}
                    title={p}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="w-3 text-[11px] tabular-nums text-[var(--rr-text-subtle)]">
                        {idx + 1}
                      </span>
                      <span className="truncate max-w-[190px]">{basename(p)}</span>
                    </span>
                  </DropdownMenu.Item>
                ))}
              </>
            ) : null}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Commands */}
      <DropdownMenu.Root>
        <MenuTrigger label={t.menuCommands} />
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={2} className={CONTENT_CLS}>
            <MenuItem
              label={t.addFilesToArchive}
              shortcut="Alt+A"
              onSelect={onOpenCreateDialog}
            />
            <MenuItem
              label={t.extractToSpecified}
              shortcut="Alt+E"
              disabled={!hasArchive}
              onSelect={onExtractCustom}
            />
            <MenuItem
              label={t.extractWithoutConfirm}
              shortcut="Alt+W"
              disabled={!hasArchive}
              onSelect={onExtractHere}
            />
            <MenuItem
              label={t.testArchivedFiles}
              shortcut="Alt+T"
              disabled={!hasArchive}
              onSelect={onTestArchive}
            />
            <MenuSep />
            <MenuItem
              label={t.viewFile}
              shortcut="Alt+V"
              disabled={!hasArchive}
              onSelect={onTogglePreview}
            />
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Tools */}
      <DropdownMenu.Root>
        <MenuTrigger label={t.menuTools} />
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={2} className={CONTENT_CLS}>
            <MenuItem label={t.findFiles} shortcut="F3" onSelect={onFocusSearch} />
            <MenuItem
              label={t.showInfo}
              shortcut="Alt+I"
              disabled={!hasLocation}
              onSelect={onShowInfo}
            />
            <MenuSep />
            <MenuItem
              label={t.openInExplorer}
              disabled={!hasLocation}
              onSelect={onOpenCurrentInExplorer}
            />
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Favorites */}
      <DropdownMenu.Root>
        <MenuTrigger label={t.menuFavorites} />
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={2} className={CONTENT_CLS}>
            <MenuItem
              label={t.addToFavorites}
              disabled={!hasLocation}
              onSelect={onAddToFavorites}
            />
            <MenuItem
              label={t.clearFavorites}
              disabled={favorites.length === 0}
              onSelect={onClearFavorites}
            />
            <MenuSep />
            {favorites.length === 0 ? (
              <div className="px-2.5 py-1.5 text-[12px] text-[var(--rr-text-subtle)]">
                {t.noFavoritesYet}
              </div>
            ) : (
              favorites.map((fav) => (
                <DropdownMenu.Item
                  key={fav.path}
                  onSelect={() => onOpenFavorite(fav)}
                  className={ITEM_CLS}
                  title={fav.path}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {fav.kind === "archive" ? (
                      <Archive className="size-3.5 shrink-0 text-[var(--rr-signal)]" />
                    ) : (
                      <Folder className="size-3.5 shrink-0 text-[var(--rr-warn)]" />
                    )}
                    <span className="truncate max-w-[165px]">{fav.name}</span>
                  </span>
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onRemoveFavorite(fav.path);
                    }}
                    className="inline-flex size-5 items-center justify-center rounded text-[var(--rr-text-subtle)] hover:text-[var(--rr-danger)]"
                    aria-label={t.removeItemAria(fav.name)}
                  >
                    <Trash2 className="size-3" />
                  </button>
                </DropdownMenu.Item>
              ))
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Options */}
      <DropdownMenu.Root>
        <MenuTrigger label={t.menuOptions} />
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={2} className={CONTENT_CLS}>
            <MenuItem label={t.settings} shortcut="Ctrl+," onSelect={onOpenSettings} />
            <DropdownMenu.Item onSelect={onToggleSidebar} className={ITEM_CLS}>
              <span>{t.showSidebar}</span>
              <span className="ml-4 flex items-center gap-2">
                {sidebarVisible ? <Check className="size-3.5 text-[var(--rr-signal)]" /> : null}
                <span className="font-mono text-[11px] text-[var(--rr-text-subtle)]">Ctrl+B</span>
              </span>
            </DropdownMenu.Item>
            <MenuSep />
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className={SUB_TRIGGER_CLS}>
                <span>{t.colorTheme}</span>
                <ChevronRight className="size-3.5 text-[var(--rr-text-subtle)]" />
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent sideOffset={4} className={CONTENT_CLS}>
                  {(
                    [
                      ["light", t.themeOptionLight],
                      ["dark", t.themeOptionDark],
                      ["gray", t.themeOptionGray],
                    ] as const
                  ).map(([val, lbl]) => (
                    <DropdownMenu.Item
                      key={val}
                      onSelect={() => onThemeChange(val)}
                      className={ITEM_CLS}
                    >
                      <span>{lbl}</span>
                      {theme === val ? <Check className="size-3.5 text-[var(--rr-signal)]" /> : null}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>

            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className={SUB_TRIGGER_CLS}>
                <span>{t.listDensity}</span>
                <ChevronRight className="size-3.5 text-[var(--rr-text-subtle)]" />
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent sideOffset={4} className={CONTENT_CLS}>
                  {(
                    [
                      ["compact", t.densityCompact],
                      ["standard", t.densityStandard],
                      ["comfortable", t.densityComfortable],
                    ] as const
                  ).map(([val, lbl]) => (
                    <DropdownMenu.Item
                      key={val}
                      onSelect={() => onDensityChange(val)}
                      className={ITEM_CLS}
                    >
                      <span>{lbl}</span>
                      {density === val ? (
                        <Check className="size-3.5 text-[var(--rr-signal)]" />
                      ) : null}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>

            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger className={SUB_TRIGGER_CLS}>
                <span>{t.languageLabel}</span>
                <ChevronRight className="size-3.5 text-[var(--rr-text-subtle)]" />
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent sideOffset={4} className={CONTENT_CLS}>
                  {(
                    [
                      ["pt-BR", t.langPtBr],
                      ["en", t.langEn],
                    ] as [Locale, string][]
                  ).map(([val, lbl]) => (
                    <DropdownMenu.Item
                      key={val}
                      onSelect={() => setLocale(val)}
                      className={ITEM_CLS}
                    >
                      <span>{lbl}</span>
                      {locale === val ? (
                        <Check className="size-3.5 text-[var(--rr-signal)]" />
                      ) : null}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>

            <MenuSep />
            <MenuItem
              label={t.clearHistory}
              disabled={recentArchives.length === 0}
              onSelect={onClearHistory}
            />
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {/* Help */}
      <DropdownMenu.Root>
        <MenuTrigger label={t.menuHelp} />
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={2} className={CONTENT_CLS}>
            <MenuItem label={t.checkUpdates} onSelect={onCheckUpdates} />
            <MenuItem label={t.aboutTitle} onSelect={onOpenSettings} />
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {favorites.length > 0 ? (
        <div className="ml-auto flex items-center gap-1 pr-1 text-[11px] text-[var(--rr-text-subtle)]">
          <Star className="size-3 text-[var(--rr-warn)]" />
          <span>{favorites.length}</span>
        </div>
      ) : null}
    </nav>
  );
}

function MenuTrigger({ label }: { label: string }) {
  return (
    <DropdownMenu.Trigger asChild>
      <button
        type="button"
        className="h-6 cursor-pointer rounded-[var(--rr-r-4)] px-2.5 text-[12.5px] text-[var(--rr-text-muted)] outline-none transition-colors hover:bg-[var(--rr-wash-strong)] hover:text-foreground data-[state=open]:bg-[var(--rr-wash-strong)] data-[state=open]:text-foreground"
      >
        {label}
      </button>
    </DropdownMenu.Trigger>
  );
}

function MenuItem({
  label,
  shortcut,
  disabled,
  onSelect,
}: {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <DropdownMenu.Item disabled={disabled} onSelect={onSelect} className={ITEM_CLS}>
      <span>{label}</span>
      {shortcut ? (
        <span className="ml-4 font-mono text-[11px] text-[var(--rr-text-subtle)]">{shortcut}</span>
      ) : null}
    </DropdownMenu.Item>
  );
}

function MenuSep() {
  return <DropdownMenu.Separator className="my-1 h-px bg-[var(--rr-line)]" />;
}
