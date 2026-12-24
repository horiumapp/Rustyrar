import React from "react";
import {
  ArrowUp,
  BookOpen,
  ChevronRight,
  FolderArchive,
  FolderOpen,
  FolderOutput,
  HardDriveDownload,
  Info,
  Lock,
  Monitor,
  PackagePlus,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, SimpleTooltip } from "@/components/ui/primitives";
import { basename } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ArchiveListing } from "@/types/archive";

interface ToolbarProps {
  listing: ArchiveListing | null;
  archiveSubPath: string;
  diskPath: string | null;
  selectedCount: number;
  previewOpen: boolean;
  canUp: boolean;
  onUp: () => void;
  onNavigateArchiveSubPath: (subPath: string) => void;
  onNavigateDiskPath: (path: string) => void;
  onOpenArchiveDialog: () => void;
  onOpenCreateDialog: () => void;
  onExtractHere: () => void;
  onExtractToFolder: () => void;
  onExtractCustom: () => void;
  onTestArchive: () => void;
  onTogglePreview: () => void;
  onFocusSearch: () => void;
  onShowInfo: () => void;
  onEnterPassword: () => void;
  busy: boolean;
}

export function Toolbar({
  listing,
  archiveSubPath,
  diskPath,
  selectedCount,
  previewOpen,
  canUp,
  onUp,
  onNavigateArchiveSubPath,
  onNavigateDiskPath,
  onOpenArchiveDialog,
  onOpenCreateDialog,
  onExtractHere,
  onExtractToFolder,
  onExtractCustom,
  onTestArchive,
  onTogglePreview,
  onFocusSearch,
  onShowInfo,
  onEnterPassword,
  busy,
}: ToolbarProps) {
  const { t } = useI18n();
  const archiveSegments = archiveSubPath ? archiveSubPath.split("/").filter(Boolean) : [];
  const isComputer = diskPath === "__COMPUTER__";
  const diskSegments =
    diskPath && !isComputer ? diskPath.split(/[\\/]+/).filter(Boolean) : [];

  const hasArchive = Boolean(listing);

  return (
    <div className="flex flex-col border-b border-[var(--rr-line)]">
      {/* Row 1: WinRAR-style Large Colorful Icon Ribbon */}
      <div className="flex h-[62px] items-center gap-1 overflow-x-auto px-2.5 py-1">
        <RibbonButton
          icon={<PackagePlus className="size-[22px] text-amber-500" />}
          label={diskPath && selectedCount > 0 ? t.compressCount(selectedCount) : t.btnAdd}
          tooltip={t.addFilesToArchive}
          onClick={onOpenCreateDialog}
        />

        <RibbonButton
          icon={<FolderOutput className="size-[22px] text-sky-500" />}
          label={selectedCount > 0 ? `${t.btnExtractTo} (${selectedCount})` : t.btnExtractTo}
          tooltip={t.extractToSpecified}
          disabled={!hasArchive || busy}
          onClick={onExtractCustom}
        />

        <RibbonButton
          icon={<HardDriveDownload className="size-[22px] text-teal-500" />}
          label={t.btnExtractHere}
          tooltip={t.extractHere}
          disabled={!hasArchive || busy}
          onClick={onExtractHere}
        />

        <RibbonButton
          icon={<ShieldCheck className="size-[22px] text-emerald-500" />}
          label={t.btnTest}
          tooltip={t.testArchivedFiles}
          disabled={!hasArchive || busy}
          onClick={onTestArchive}
        />

        <RibbonButton
          icon={<BookOpen className="size-[22px] text-violet-500" />}
          label={t.btnView}
          tooltip={t.previewTooltip}
          active={hasArchive && previewOpen}
          disabled={!hasArchive}
          onClick={onTogglePreview}
        />

        <RibbonButton
          icon={<Search className="size-[22px] text-blue-500" />}
          label={t.btnFind}
          tooltip={`${t.findFiles} (F3 / Ctrl+F)`}
          onClick={onFocusSearch}
        />

        <RibbonButton
          icon={<Info className="size-[22px] text-cyan-500" />}
          label={t.btnInfo}
          tooltip={`${t.showInfo} (Alt+I)`}
          disabled={!hasArchive && !diskPath}
          onClick={onShowInfo}
        />

        <div className="mx-1.5 h-8 w-px shrink-0 bg-[var(--rr-line)]" />

        <RibbonButton
          icon={<FolderOpen className="size-[22px] text-orange-500" />}
          label={t.btnOpen}
          tooltip={`${t.openArchive} (Ctrl+O)`}
          onClick={onOpenArchiveDialog}
        />

        {hasArchive ? (
          <div className="ml-auto flex shrink-0 items-center gap-1.5 pl-2">
            <Button variant="default" size="sm" disabled={busy} onClick={onExtractToFolder}>
              <FolderOutput data-icon="inline-start" />
              {selectedCount > 0 ? t.extractSelectedCount(selectedCount) : t.extractToFolder}
            </Button>
          </div>
        ) : null}
      </div>

      {/* Row 2: Up Button + Address / Breadcrumb Bar */}
      <div className="flex h-10 items-center justify-between gap-2 border-t border-[var(--rr-line)] px-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <SimpleTooltip content={t.upTooltip}>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!canUp}
              onClick={onUp}
              aria-label={t.upAria}
            >
              <ArrowUp className="size-4" />
            </Button>
          </SimpleTooltip>

          <nav
            aria-label={t.currentLocationAria}
            className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-wash)] px-2.5 py-1 text-[13px]"
          >
            {listing ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateArchiveSubPath("")}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--rr-r-4)] px-1.5 py-0.5 font-semibold text-foreground hover:bg-[var(--rr-wash-strong)]"
                >
                  <FolderArchive className="size-3.5 text-[var(--rr-signal)]" />
                  <span className="max-w-[240px] truncate">{basename(listing.archivePath)}</span>
                </button>
                {archiveSegments.map((seg, idx) => {
                  const target = archiveSegments.slice(0, idx + 1).join("/");
                  const isLast = idx === archiveSegments.length - 1;
                  return (
                    <React.Fragment key={target}>
                      <ChevronRight className="size-3.5 shrink-0 text-[var(--rr-text-subtle)]" />
                      <button
                        type="button"
                        onClick={() => onNavigateArchiveSubPath(target)}
                        className={`shrink-0 cursor-pointer rounded-[var(--rr-r-4)] px-1.5 py-0.5 hover:bg-[var(--rr-wash-strong)] ${
                          isLast ? "font-semibold text-foreground" : "text-[var(--rr-text-muted)]"
                        }`}
                      >
                        {seg}
                      </button>
                    </React.Fragment>
                  );
                })}
              </>
            ) : isComputer ? (
              <span className="inline-flex items-center gap-1.5 px-1 font-semibold text-foreground">
                <Monitor className="size-3.5 text-[var(--rr-signal)]" />
                <span>{t.placeComputer}</span>
              </span>
            ) : diskPath ? (
              <>
                {diskSegments.map((seg, idx) => {
                  const rebuilt = diskPath.includes("\\")
                    ? idx === 0 && seg.endsWith(":")
                      ? `${seg}\\`
                      : diskSegments.slice(0, idx + 1).join("\\")
                    : `/${diskSegments.slice(0, idx + 1).join("/")}`;
                  const isLast = idx === diskSegments.length - 1;
                  return (
                    <React.Fragment key={`${rebuilt}-${idx}`}>
                      {idx > 0 ? (
                        <ChevronRight className="size-3.5 shrink-0 text-[var(--rr-text-subtle)]" />
                      ) : null}
                      <button
                        type="button"
                        onClick={() => onNavigateDiskPath(rebuilt)}
                        className={`shrink-0 cursor-pointer rounded-[var(--rr-r-4)] px-1.5 py-0.5 hover:bg-[var(--rr-wash-strong)] ${
                          isLast ? "font-semibold text-foreground" : "text-[var(--rr-text-muted)]"
                        }`}
                      >
                        {seg}
                      </button>
                    </React.Fragment>
                  );
                })}
              </>
            ) : (
              <span className="px-1 text-[var(--rr-text-subtle)]">{t.noArchiveOpen}</span>
            )}
          </nav>
        </div>

        {listing ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <Badge variant="default">{listing.formatLabel}</Badge>
            {listing.hasEncryptedEntries ? (
              <Button variant="ghost" size="sm" onClick={onEnterPassword}>
                <Lock data-icon="inline-start" />
                {t.password}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function RibbonButton({
  icon,
  label,
  tooltip,
  disabled,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  tooltip: string;
  disabled?: boolean;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <SimpleTooltip content={tooltip}>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={cn(
          "flex h-[52px] min-w-[66px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--rr-r-8)] px-2.5 text-[11.5px] font-medium transition-colors duration-[100ms] select-none",
          active
            ? "bg-[var(--rr-selected)] text-foreground ring-1 ring-inset ring-[var(--rr-signal-line)]"
            : "text-foreground hover:bg-[var(--rr-wash-strong)]",
          disabled && "pointer-events-none opacity-40",
        )}
      >
        {icon}
        <span className="max-w-[96px] truncate leading-none">{label}</span>
      </button>
    </SimpleTooltip>
  );
}
