import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { AlertCircle, CheckCircle2, FolderOpen, Maximize2, Minimize2, Minus, Pause, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RustyRarMark } from "@/components/FileIcons";
import { Progress } from "@/components/ui/primitives";
import { basename, formatBytes, formatDurationHms, formatElapsed, formatSpeed } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { JobFinishedPayload, ProgressEvent } from "@/types/archive";

gsap.registerPlugin(useGSAP);

export interface ActiveJobMeta {
  operation: "extract" | "create" | "test";
  sourcePath: string;
  destinationLabel?: string;
}

interface OperationCenterProps {
  activeJobId: number | null;
  jobMeta: ActiveJobMeta | null;
  progress: ProgressEvent | null;
  lastOutcome: JobFinishedPayload | null;
  inBackground: boolean;
  standalone?: boolean;
  onToggleBackground: () => void;
  onTogglePause: (jobId: number, paused: boolean) => void;
  onCancel: (jobId: number) => void;
  onDismissOutcome: () => void;
  onMinimizeWindow?: () => void;
  onCloseWindow?: () => void;
  onOpenFolder?: (path: string) => void;
  onOpenFullApp?: () => void;
}

export function OperationCenter({
  activeJobId,
  jobMeta,
  progress,
  lastOutcome,
  inBackground,
  standalone = false,
  onToggleBackground,
  onTogglePause,
  onCancel,
  onDismissOutcome,
  onMinimizeWindow,
  onCloseWindow,
  onOpenFolder,
  onOpenFullApp,
}: OperationCenterProps) {
  const { t } = useI18n();
  const modalRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const isRunning = activeJobId !== null;
  const visible = isRunning || lastOutcome !== null;

  useGSAP(
    () => {
      const target = isRunning && !inBackground ? modalRef.current : cardRef.current;
      if (!visible || !target) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          target,
          { y: 10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.16, ease: "power2.out", clearProps: "transform" },
        );
      });
      return () => mm.revert();
    },
    { scope: modalRef, dependencies: [isRunning, inBackground, lastOutcome !== null] },
  );

  if (!visible && !standalone) return null;

  const op = jobMeta?.operation ?? (progress?.operation as ActiveJobMeta["operation"]) ?? "extract";
  const targetName = jobMeta?.sourcePath ? basename(jobMeta.sourcePath) : "archive";
  const windowTitle =
    op === "create"
      ? t.opCreating(targetName)
      : op === "test"
        ? t.opTesting(targetName)
        : t.opExtracting(targetName);
  const actionVerb = progress?.paused
    ? t.verbPaused
    : op === "create"
      ? t.verbCompressing
      : op === "test"
        ? t.verbTesting
        : t.verbExtracting;

  const pct = Math.min(100, Math.max(0, Math.round(progress?.percent ?? 0)));
  const isPaused = Boolean(progress?.paused);

  // Standalone compact progress window (Explorer right-click extract/compress — no full app behind it)
  if (standalone) {
    const outPath = lastOutcome?.summary?.outputPath ?? jobMeta?.destinationLabel ?? "";
    return (
      <div className="flex h-screen w-screen flex-col gap-3 overflow-hidden bg-[var(--rr-overlay)] p-4 text-foreground select-none">
        {/* Draggable header */}
        <div
          data-tauri-drag-region
          className="flex items-center justify-between gap-2 border-b border-[var(--rr-line)] pb-2.5"
        >
          <div className="flex min-w-0 items-center gap-2" data-tauri-drag-region>
            <RustyRarMark size={18} />
            <span className="truncate text-[13px] font-semibold tracking-tight text-foreground" data-tauri-drag-region>
              {isRunning
                ? windowTitle
                : lastOutcome?.ok
                  ? t.doneTitle(targetName)
                  : lastOutcome?.cancelled
                    ? t.cancelledTitle(targetName)
                    : lastOutcome
                      ? t.failedTitle(targetName)
                      : "RustyRAR"}
            </span>
            {isRunning && isPaused ? (
              <span className="rounded-[var(--rr-r-4)] border border-[var(--rr-signal-line)] bg-[var(--rr-signal-wash)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--rr-signal)]">
                {t.pausedBadge}
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={onMinimizeWindow}
              aria-label={t.minimize}
            >
              <Minus />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => {
                if (isRunning && activeJobId !== null) onCancel(activeJobId);
                onCloseWindow?.();
              }}
              aria-label={t.close}
            >
              <X />
            </Button>
          </div>
        </div>

        {isRunning ? (
          <>
            <div className="flex flex-col gap-2 rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-surface)] p-3">
              {jobMeta?.sourcePath ? (
                <div className="truncate font-mono text-[11px] text-[var(--rr-text-muted)]" title={jobMeta.sourcePath}>
                  {jobMeta.sourcePath}
                </div>
              ) : null}
              {jobMeta?.destinationLabel ? (
                <div className="truncate text-[11px] text-[var(--rr-text-subtle)]" title={jobMeta.destinationLabel}>
                  {t.toDestination} {jobMeta.destinationLabel}
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-2 text-[12px]">
                <span className="truncate text-foreground">
                  <span className="mr-1.5 text-[var(--rr-text-subtle)]">{actionVerb}</span>
                  <span className="font-mono">{progress?.currentFile || t.scanningEntries}</span>
                </span>
                <span className="shrink-0 font-mono tabular-nums text-[var(--rr-text-muted)]">
                  {pct}%
                </span>
              </div>
              <Progress value={pct} />
            </div>

            <div className="flex flex-col gap-2.5 rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-surface)] p-3">
              <div className="grid grid-cols-[1fr_auto] gap-y-1 text-[12px]">
                <span className="text-[var(--rr-text-muted)]">{t.elapsedTime}</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatDurationHms(progress?.elapsedMs ?? 0)}
                </span>

                <span className="text-[var(--rr-text-muted)]">{t.timeLeft}</span>
                <span className="font-mono tabular-nums text-foreground">
                  {isPaused ? t.pausedBadge : formatDurationHms(progress?.etaMs)}
                </span>

                <span className="text-[var(--rr-text-muted)]">{t.speed}</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatSpeed(progress?.speedMbS ?? 0)}
                </span>
              </div>

              <div className="border-t border-[var(--rr-line)] pt-2">
                <div className="mb-1.5 flex items-center justify-between text-[12px] tabular-nums">
                  <span className="truncate text-[var(--rr-text-muted)]">
                    {t.processed}{" "}
                    {progress
                      ? `(${progress.filesDone}/${progress.filesTotal || "?"} ${t.filesUnit} · ${formatBytes(progress.bytesDone)}${progress.bytesTotal > 0 ? ` / ${formatBytes(progress.bytesTotal)}` : ""})`
                      : ""}
                  </span>
                  <span className="shrink-0 font-mono text-foreground">{pct}%</span>
                </div>
                <Progress value={pct} />
              </div>
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
              <Button variant="ghost" size="sm" onClick={onOpenFullApp}>
                {t.openApp}
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={onMinimizeWindow}>
                  {t.background}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => activeJobId !== null && onTogglePause(activeJobId, !isPaused)}
                >
                  {isPaused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                  {isPaused ? t.resume : t.pause}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => activeJobId !== null && onCancel(activeJobId)}
                >
                  {t.cancel}
                </Button>
              </div>
            </div>
          </>
        ) : lastOutcome ? (
          <>
            <div className="flex flex-1 flex-col justify-center gap-3 rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-surface)] p-4">
              <div className="flex items-start gap-2.5">
                {lastOutcome.ok ? (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[var(--rr-synced)]" />
                ) : (
                  <AlertCircle className="mt-0.5 size-5 shrink-0 text-[var(--rr-danger)]" />
                )}
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-[14px] font-semibold text-foreground">
                    {lastOutcome.ok
                      ? t.completedCount(lastOutcome.summary?.filesProcessed ?? 0)
                      : lastOutcome.cancelled
                        ? t.operationCancelled
                        : t.operationFailed}
                  </span>
                  <span className="break-words text-[12px] text-[var(--rr-text-muted)]">
                    {lastOutcome.ok && lastOutcome.summary
                      ? t.summaryProcessed(
                          formatBytes(lastOutcome.summary.bytesProcessed),
                          formatSpeed(lastOutcome.summary.averageSpeedMbS),
                          formatElapsed(lastOutcome.summary.elapsedMs),
                        )
                      : lastOutcome.error}
                  </span>
                  {outPath && lastOutcome.ok ? (
                    <span className="truncate font-mono text-[11px] text-[var(--rr-text-subtle)]" title={outPath}>
                      {outPath}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
              <Button variant="ghost" size="sm" onClick={onOpenFullApp}>
                {t.openApp}
              </Button>
              <div className="flex items-center gap-2">
                {lastOutcome.ok && outPath && onOpenFolder ? (
                  <Button variant="outline" size="sm" onClick={() => onOpenFolder(outPath)}>
                    <FolderOpen className="size-3.5" />
                    {t.openFolder}
                  </Button>
                ) : null}
                <Button size="sm" onClick={onCloseWindow}>
                  {t.close}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-surface)] text-[13px] text-[var(--rr-text-muted)]">
            {t.preparingOperation}
          </div>
        )}
      </div>
    );
  }

  // WinRAR-style foreground operation window
  if (isRunning && !inBackground) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
        role="dialog"
        aria-modal="true"
        aria-label={windowTitle}
      >
        <div
          ref={modalRef}
          className="flex w-[440px] max-w-full flex-col gap-3 rounded-[var(--rr-r-12)] border border-[var(--rr-line)] bg-[var(--rr-overlay)] p-4 shadow-[var(--rr-elev-modal)]"
        >
          {/* Window header */}
          <div className="flex items-center justify-between gap-2 border-b border-[var(--rr-line)] pb-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-[14px] font-semibold tracking-tight text-foreground">
                {windowTitle}
              </span>
              {isPaused ? (
                <span className="rounded-[var(--rr-r-4)] border border-[var(--rr-signal-line)] bg-[var(--rr-signal-wash)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--rr-signal)]">
                  {t.pausedBadge}
                </span>
              ) : null}
            </div>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={onToggleBackground}
              aria-label={t.sendToBackgroundAria}
              title={t.runInBackgroundTitle}
            >
              <Minimize2 />
            </Button>
          </div>

          {/* Section 1: Source, current file & current progress */}
          <div className="flex flex-col gap-2 rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-surface)] p-3">
            {jobMeta?.sourcePath ? (
              <div className="truncate font-mono text-[11px] text-[var(--rr-text-muted)]" title={jobMeta.sourcePath}>
                {jobMeta.sourcePath}
              </div>
            ) : null}
            {jobMeta?.destinationLabel ? (
              <div className="truncate text-[11px] text-[var(--rr-text-subtle)]" title={jobMeta.destinationLabel}>
                {t.toDestination} {jobMeta.destinationLabel}
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-2 text-[12px]">
              <span className="truncate text-foreground">
                <span className="mr-1.5 text-[var(--rr-text-subtle)]">{actionVerb}</span>
                <span className="font-mono">{progress?.currentFile || t.scanningEntries}</span>
              </span>
              <span className="shrink-0 font-mono tabular-nums text-[var(--rr-text-muted)]">
                {pct}%
              </span>
            </div>
            <Progress value={pct} />
          </div>

          {/* Section 2: Elapsed time, Time left & Processed */}
          <div className="flex flex-col gap-2.5 rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-surface)] p-3">
            <div className="grid grid-cols-[1fr_auto] gap-y-1 text-[12px]">
              <span className="text-[var(--rr-text-muted)]">{t.elapsedTime}</span>
              <span className="font-mono tabular-nums text-foreground">
                {formatDurationHms(progress?.elapsedMs ?? 0)}
              </span>

              <span className="text-[var(--rr-text-muted)]">{t.timeLeft}</span>
              <span className="font-mono tabular-nums text-foreground">
                {isPaused ? t.pausedBadge : formatDurationHms(progress?.etaMs)}
              </span>

              <span className="text-[var(--rr-text-muted)]">{t.speed}</span>
              <span className="font-mono tabular-nums text-foreground">
                {formatSpeed(progress?.speedMbS ?? 0)}
              </span>
            </div>

            <div className="border-t border-[var(--rr-line)] pt-2">
              <div className="mb-1.5 flex items-center justify-between text-[12px] tabular-nums">
                <span className="text-[var(--rr-text-muted)]">
                  {t.processed}{" "}
                  {progress
                    ? `(${progress.filesDone}/${progress.filesTotal || "?"} ${t.filesUnit} · ${formatBytes(progress.bytesDone)}${progress.bytesTotal > 0 ? ` / ${formatBytes(progress.bytesTotal)}` : ""})`
                    : ""}
                </span>
                <span className="font-mono text-foreground">{pct}%</span>
              </div>
              <Progress value={pct} />
            </div>
          </div>

          {/* Bottom actions matching WinRAR layout: Background, Pause/Resume, Cancel */}
          <div className="flex items-center justify-end gap-2 pt-0.5">
            <Button variant="outline" size="sm" onClick={onToggleBackground}>
              {t.background}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => activeJobId !== null && onTogglePause(activeJobId, !isPaused)}
            >
              {isPaused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
              {isPaused ? t.resume : t.pause}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => activeJobId !== null && onCancel(activeJobId)}
            >
              {t.cancel}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Compact bottom-right floating status card (Background mode or Completion banner)
  return (
    <div
      ref={cardRef}
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-9 z-40 w-[390px] max-w-[calc(100vw-32px)] rounded-[var(--rr-r-12)] border border-[var(--rr-line)] bg-[var(--rr-overlay)] p-3.5 shadow-[var(--rr-elev-float)]"
    >
      {isRunning ? (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[13px] font-semibold text-foreground">
                {windowTitle}
              </span>
              <span className="truncate font-mono text-[11px] text-[var(--rr-text-subtle)]">
                {isPaused ? `${t.pausedBadge} · ` : ""}
                {progress?.currentFile || t.scanningEntries}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={onToggleBackground}
                aria-label={t.showProgressWindowAria}
                title={t.showProgressWindowAria}
              >
                <Maximize2 />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => activeJobId !== null && onTogglePause(activeJobId, !isPaused)}
              >
                {isPaused ? t.resume : t.pause}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => activeJobId !== null && onCancel(activeJobId)}
              >
                {t.cancel}
              </Button>
            </div>
          </div>

          <Progress value={pct} />

          <div className="flex items-center justify-between text-[12px] tabular-nums text-[var(--rr-text-muted)]">
            <span>
              {progress
                ? `${progress.filesDone}/${progress.filesTotal || "?"} ${t.filesUnit} (${pct}%)`
                : t.starting}
            </span>
            <span>
              {progress
                ? `${formatSpeed(progress.speedMbS)} · ETA ${formatDurationHms(progress.etaMs)}`
                : "00:00:00"}
            </span>
          </div>
        </div>
      ) : lastOutcome ? (
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            {lastOutcome.ok ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[var(--rr-synced)]" />
            ) : (
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-[var(--rr-danger)]" />
            )}
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-foreground">
                {lastOutcome.ok
                  ? lastOutcome.testSummary
                    ? t.verifiedCount(lastOutcome.testSummary.filesTested)
                    : t.completedCount(lastOutcome.summary?.filesProcessed ?? 0)
                  : lastOutcome.cancelled
                    ? t.operationCancelled
                    : t.operationFailed}
              </span>
              <span className="break-words text-[12px] text-[var(--rr-text-muted)]">
                {lastOutcome.ok && lastOutcome.summary
                  ? t.summaryProcessed(
                      formatBytes(lastOutcome.summary.bytesProcessed),
                      formatSpeed(lastOutcome.summary.averageSpeedMbS),
                      formatElapsed(lastOutcome.summary.elapsedMs),
                    )
                  : lastOutcome.ok && lastOutcome.testSummary
                    ? t.summaryVerified(
                        formatBytes(lastOutcome.testSummary.bytesVerified),
                        formatElapsed(lastOutcome.testSummary.elapsedMs),
                      )
                    : lastOutcome.error}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={onDismissOutcome}
            aria-label={t.dismissNotificationAria}
          >
            <X />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
