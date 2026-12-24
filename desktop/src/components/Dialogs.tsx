import React, { useEffect, useState } from "react";
import { AlertCircle, FolderPlus, Lock, Plus, Trash2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Alert,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Separator,
  Switch,
} from "@/components/ui/primitives";
import { pickFilesOrFolders, pickFolderDestination, pickSaveArchivePath } from "@/lib/tauri";
import { basename, dirname, formatBytes } from "@/lib/format";
import { playCompletionSound } from "@/lib/sound";
import { type Locale, useI18n } from "@/lib/i18n";
import type {
  ArchiveFormat,
  ArchiveListing,
  CompressionLevel,
  ContextMenuStatus,
  DensityMode,
  ExtractTarget,
  OverwritePolicy,
  ThemeMode,
  UpdateInfo,
} from "@/types/archive";

/* --- Create Archive Dialog --- */

interface CreateArchiveDialogProps {
  open: boolean;
  initialInputs: string[];
  onOpenChange: (open: boolean) => void;
  onConfirm: (opts: {
    inputs: string[];
    outputPath: string;
    format: ArchiveFormat;
    level: CompressionLevel;
    password: string | null;
    threads: number;
  }) => void;
}

const FORMAT_EXT: Record<ArchiveFormat, string> = {
  zip: "zip",
  seven_z: "7z",
  tar_gz: "tar.gz",
  zst: "zst",
  tar: "tar",
  tar_zst: "tar.zst",
  gz: "gz",
  rar: "rar",
};

export function CreateArchiveDialog({
  open,
  initialInputs,
  onOpenChange,
  onConfirm,
}: CreateArchiveDialogProps) {
  const { t } = useI18n();
  const [inputs, setInputs] = useState<string[]>(initialInputs);
  const [format, setFormat] = useState<ArchiveFormat>("zip");
  const [level, setLevel] = useState<CompressionLevel>("normal");
  const [outputPath, setOutputPath] = useState<string>("");
  const [encrypt, setEncrypt] = useState(false);
  const [password, setPassword] = useState("");
  const [threads, setThreads] = useState<string>("0");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setInputs(initialInputs);
    setErr(null);
    setEncrypt(false);
    setPassword("");
    if (initialInputs.length > 0) {
      const first = initialInputs[0];
      const base = basename(first).replace(/\.[^.]+$/, "") || "archive";
      const sep = first.includes("\\") ? "\\" : "/";
      setOutputPath(`${dirname(first)}${sep}${base}.${FORMAT_EXT[format]}`);
    } else {
      setOutputPath("");
    }
  }, [open, initialInputs]);

  const handleFormatChange = (next: ArchiveFormat) => {
    setFormat(next);
    if (next !== "zip" && next !== "seven_z") {
      setEncrypt(false);
      setPassword("");
    }
    if (outputPath) {
      const stripped = outputPath.replace(/\.(zip|7z|tar\.gz|tar\.zst|tgz|tzst|tar|gz|zst)$/i, "");
      setOutputPath(`${stripped}.${FORMAT_EXT[next]}`);
    }
  };

  const supportsAes = format === "zip" || format === "seven_z";

  const addItems = async (dir: boolean) => {
    const picked = await pickFilesOrFolders(dir);
    if (picked.length === 0) return;
    setInputs((prev) => Array.from(new Set([...prev, ...picked])));
    if (!outputPath && picked[0]) {
      const first = picked[0];
      const base = basename(first).replace(/\.[^.]+$/, "") || "archive";
      const sep = first.includes("\\") ? "\\" : "/";
      setOutputPath(`${dirname(first)}${sep}${base}.${FORMAT_EXT[format]}`);
    }
  };

  const browseOutput = async () => {
    const def = outputPath || `archive.${FORMAT_EXT[format]}`;
    const chosen = await pickSaveArchivePath(def, FORMAT_EXT[format]);
    if (chosen) setOutputPath(chosen);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputs.length === 0) {
      setErr(t.errAddOneInput);
      return;
    }
    if (!outputPath.trim()) {
      setErr(t.errChooseOutput);
      return;
    }
    if (encrypt && !password.trim()) {
      setErr(t.errEnterAesPassword);
      return;
    }
    onConfirm({
      inputs,
      outputPath: outputPath.trim(),
      format,
      level,
      password: encrypt && supportsAes ? password : null,
      threads: Math.max(0, Number.parseInt(threads, 10) || 0),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent wide>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{t.createArchive}</DialogTitle>
            <DialogDescription>
              {t.createDialogDesc}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="mt-4">
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel>{t.sourceFilesFolders(inputs.length)}</FieldLabel>
                <div className="flex items-center gap-1.5">
                  <Button type="button" size="xs" variant="outline" onClick={() => addItems(false)}>
                    <Plus data-icon="inline-start" />
                    {t.addFiles}
                  </Button>
                  <Button type="button" size="xs" variant="outline" onClick={() => addItems(true)}>
                    <FolderPlus data-icon="inline-start" />
                    {t.addFolders}
                  </Button>
                </div>
              </div>
              <div className="max-h-28 overflow-y-auto rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-wash)] p-1.5">
                {inputs.length === 0 ? (
                  <p className="px-2 py-2 text-[12px] text-[var(--rr-text-subtle)]">
                    {t.noInputsYet}
                  </p>
                ) : (
                  inputs.map((item) => (
                    <div
                      key={item}
                      className="flex items-center justify-between gap-2 rounded-[var(--rr-r-4)] px-2 py-1 text-[12px] hover:bg-[var(--rr-wash)]"
                    >
                      <span className="truncate font-mono text-foreground">{item}</span>
                      <button
                        type="button"
                        onClick={() => setInputs((p) => p.filter((x) => x !== item))}
                        aria-label={t.removeItemAria(basename(item))}
                        className="shrink-0 cursor-pointer text-[var(--rr-text-subtle)] hover:text-[var(--rr-danger)]"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="create-format">{t.archiveFormat}</FieldLabel>
                <Select value={format} onValueChange={(v) => handleFormatChange(v as ArchiveFormat)}>
                  <SelectTrigger id="create-format" aria-label={t.archiveFormat}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="zip">ZIP (.zip)</SelectItem>
                      <SelectItem value="seven_z">7-Zip (.7z)</SelectItem>
                      <SelectItem value="tar_gz">TAR + GZip (.tar.gz)</SelectItem>
                      <SelectItem value="zst">Zstandard (.zst)</SelectItem>
                      <SelectItem value="tar_zst">TAR + Zstd (.tar.zst)</SelectItem>
                      <SelectItem value="tar">TAR (.tar)</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="create-level">{t.compressionLevel}</FieldLabel>
                <Select value={level} onValueChange={(v) => setLevel(v as CompressionLevel)}>
                  <SelectTrigger id="create-level" aria-label={t.compressionLevel}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="store">{t.levelStore}</SelectItem>
                      <SelectItem value="fast">{t.levelFast}</SelectItem>
                      <SelectItem value="normal">{t.levelNormal}</SelectItem>
                      <SelectItem value="maximum">{t.levelMaximum}</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="create-output">{t.destinationArchive}</FieldLabel>
              <div className="flex gap-2">
                <Input
                  id="create-output"
                  value={outputPath}
                  onChange={(e) => setOutputPath(e.target.value)}
                  placeholder="C:\Users\...\archive.zip"
                />
                <Button type="button" variant="outline" onClick={browseOutput}>
                  {t.browseEllipsis}
                </Button>
              </div>
            </Field>

            <div className="grid grid-cols-[1fr_140px] gap-3">
              <Field orientation="horizontal" className="rounded-[var(--rr-r-8)] border border-[var(--rr-line)] px-3 py-2">
                <div className="flex flex-col">
                  <FieldLabel className="flex items-center gap-1.5">
                    <Lock className="size-3.5 text-[var(--rr-text-muted)]" />
                    {t.aesEncryption}
                  </FieldLabel>
                  <FieldDescription>
                    {supportsAes ? t.encryptEntriesDesc : t.encryptAvailDesc}
                  </FieldDescription>
                </div>
                <Switch
                  checked={encrypt}
                  disabled={!supportsAes}
                  onCheckedChange={setEncrypt}
                  aria-label={t.enableAesAria}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="threads-input">{t.workerThreads}</FieldLabel>
                <Input
                  id="threads-input"
                  type="number"
                  min={0}
                  max={64}
                  value={threads}
                  onChange={(e) => setThreads(e.target.value)}
                  placeholder={t.threadsPlaceholder}
                />
              </Field>
            </div>

            {encrypt && supportsAes ? (
              <Field>
                <FieldLabel htmlFor="create-password">{t.encryptionPassword}</FieldLabel>
                <Input
                  id="create-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.strongPasswordPlaceholder}
                  autoFocus
                />
              </Field>
            ) : null}

            {err ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{err}</span>
              </Alert>
            ) : null}
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t.cancel}
            </Button>
            <Button type="submit">{t.createArchive}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* --- Extract Custom / Options Dialog --- */

interface ExtractDialogProps {
  open: boolean;
  archivePath: string;
  selectedCount: number;
  onOpenChange: (open: boolean) => void;
  onConfirm: (target: ExtractTarget, overwritePolicy: OverwritePolicy, password: string | null) => void;
}

export function ExtractDialog({
  open,
  archivePath,
  selectedCount,
  onOpenChange,
  onConfirm,
}: ExtractDialogProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<"to_folder" | "here" | "custom">("custom");
  const [customDir, setCustomDir] = useState<string>(dirname(archivePath));
  const [overwritePolicy, setOverwritePolicy] = useState<OverwritePolicy>("overwrite");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (open) {
      setCustomDir(dirname(archivePath));
      setPassword("");
    }
  }, [open, archivePath]);

  const browse = async () => {
    const dir = await pickFolderDestination(t.extractFilesToTitle);
    if (dir) setCustomDir(dir);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const target: ExtractTarget =
      mode === "here"
        ? { mode: "here" }
        : mode === "to_folder"
          ? { mode: "to_folder" }
          : { mode: "custom", path: customDir };
    onConfirm(target, overwritePolicy, password || null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{t.extractDialogTitle}</DialogTitle>
            <DialogDescription>
              {selectedCount > 0
                ? t.extractSelectedDesc(selectedCount)
                : t.extractAllDesc(basename(archivePath))}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="mt-4">
            <Field>
              <FieldLabel htmlFor="extract-mode">{t.extractionMode}</FieldLabel>
              <Select value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
                <SelectTrigger id="extract-mode" aria-label={t.extractionMode}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="custom">{t.modeCustom}</SelectItem>
                    <SelectItem value="to_folder">{t.modeToFolder}</SelectItem>
                    <SelectItem value="here">{t.modeHere}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            {mode === "custom" ? (
              <Field>
                <FieldLabel htmlFor="extract-dir">{t.destinationFolder}</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    id="extract-dir"
                    value={customDir}
                    onChange={(e) => setCustomDir(e.target.value)}
                  />
                  <Button type="button" variant="outline" onClick={browse}>
                    {t.browseEllipsis}
                  </Button>
                </div>
              </Field>
            ) : null}

            <Field>
              <FieldLabel htmlFor="extract-pw">{t.passwordIfEncrypted}</FieldLabel>
              <Input
                id="extract-pw"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.leaveBlankPlaceholder}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="extract-overwrite-policy">{t.overwritePolicyLabel}</FieldLabel>
              <Select
                value={overwritePolicy}
                onValueChange={(v) => setOverwritePolicy(v as OverwritePolicy)}
              >
                <SelectTrigger id="extract-overwrite-policy" aria-label={t.overwritePolicyLabel}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="overwrite">{t.policyOverwrite}</SelectItem>
                    <SelectItem value="skip">{t.policySkip}</SelectItem>
                    <SelectItem value="rename">{t.policyRename}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t.cancel}
            </Button>
            <Button type="submit">{t.extractFiles}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* --- Password Prompt Dialog --- */

interface PasswordDialogProps {
  open: boolean;
  archiveName: string;
  errorMessage: string | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (password: string) => void;
}

export function PasswordDialog({
  open,
  archiveName,
  errorMessage,
  onOpenChange,
  onSubmit,
}: PasswordDialogProps) {
  const { t } = useI18n();
  const [pw, setPw] = useState("");

  useEffect(() => {
    if (open) setPw("");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(pw);
          }}
        >
          <DialogHeader>
            <DialogTitle>{t.passwordRequiredTitle}</DialogTitle>
            <DialogDescription>
              {t.passwordRequiredDesc(archiveName)}
            </DialogDescription>
          </DialogHeader>

          <FieldGroup className="mt-4">
            <Field>
              <FieldLabel htmlFor="archive-pw-prompt">{t.password}</FieldLabel>
              <Input
                id="archive-pw-prompt"
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoFocus
              />
            </Field>

            {errorMessage ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{errorMessage}</span>
              </Alert>
            ) : null}
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t.cancel}
            </Button>
            <Button type="submit">{t.unlockArchive}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* --- Settings & OS Integration Dialog --- */

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  density: DensityMode;
  onDensityChange: (density: DensityMode) => void;
  soundEnabled: boolean;
  onSoundEnabledChange: (enabled: boolean) => void;
  contextMenuStatus: ContextMenuStatus;
  onToggleContextMenu: (enable: boolean) => Promise<void>;
  appVersion: string;
  updateInfo: UpdateInfo | null;
  checkingUpdate: boolean;
  installingUpdate: boolean;
  updateError: string | null;
  onCheckUpdate: () => Promise<void>;
  onInstallUpdate: () => Promise<void>;
}

export function SettingsDialog({
  open,
  onOpenChange,
  theme,
  onThemeChange,
  density,
  onDensityChange,
  soundEnabled,
  onSoundEnabledChange,
  contextMenuStatus,
  onToggleContextMenu,
  appVersion,
  updateInfo,
  checkingUpdate,
  installingUpdate,
  updateError,
  onCheckUpdate,
  onInstallUpdate,
}: SettingsDialogProps) {
  const { locale, setLocale, t } = useI18n();
  const [savingCtx, setSavingCtx] = useState(false);
  const [ctxErr, setCtxErr] = useState<string | null>(null);

  const handleCtxToggle = async (next: boolean) => {
    setSavingCtx(true);
    setCtxErr(null);
    try {
      await onToggleContextMenu(next);
    } catch (e) {
      setCtxErr(String(e));
    } finally {
      setSavingCtx(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent wide>
        <DialogHeader>
          <DialogTitle>{t.settings}</DialogTitle>
          <DialogDescription>
            {t.settingsDesc}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup className="mt-4">
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="settings-theme">{t.colorTheme}</FieldLabel>
              <Select value={theme} onValueChange={(v) => onThemeChange(v as ThemeMode)}>
                <SelectTrigger id="settings-theme" aria-label={t.colorTheme}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="light">{t.themeOptionLight}</SelectItem>
                    <SelectItem value="dark">{t.themeOptionDark}</SelectItem>
                    <SelectItem value="gray">{t.themeOptionGray}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="settings-density">{t.listDensity}</FieldLabel>
              <Select value={density} onValueChange={(v) => onDensityChange(v as DensityMode)}>
                <SelectTrigger id="settings-density" aria-label={t.listDensity}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="compact">{t.densityCompact}</SelectItem>
                    <SelectItem value="standard">{t.densityStandard}</SelectItem>
                    <SelectItem value="comfortable">{t.densityComfortable}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <Field orientation="horizontal">
            <FieldLabel htmlFor="settings-language">{t.languageLabel}</FieldLabel>
            <Select value={locale} onValueChange={(v) => setLocale(v as Locale)}>
              <SelectTrigger id="settings-language" className="w-[210px] shrink-0" aria-label={t.languageLabel}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="pt-BR">{t.langPtBr}</SelectItem>
                  <SelectItem value="en">{t.langEn}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Separator className="my-1" />

          <Field orientation="horizontal">
            <div className="flex flex-col pr-4">
              <FieldLabel className="flex items-center gap-1.5">
                <Volume2 className="size-3.5 text-[var(--rr-text-muted)]" />
                {t.soundTitle}
              </FieldLabel>
              <FieldDescription>{t.soundDesc}</FieldDescription>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => playCompletionSound("success")}
              >
                {t.testSound}
              </Button>
              <Switch
                checked={soundEnabled}
                onCheckedChange={onSoundEnabledChange}
                aria-label={t.enableSoundAria}
              />
            </div>
          </Field>

          <Separator className="my-1" />

          <Field orientation="horizontal">
            <div className="flex flex-col pr-4">
              <FieldLabel>{t.contextMenuTitle}</FieldLabel>
              <FieldDescription>
                {t.contextMenuDesc}
              </FieldDescription>
            </div>
            <Switch
              checked={contextMenuStatus.enabled}
              disabled={!contextMenuStatus.supported || savingCtx}
              onCheckedChange={handleCtxToggle}
              aria-label={t.enableContextMenuAria}
            />
          </Field>

          {ctxErr ? (
            <Alert variant="destructive">
              <AlertCircle className="size-4 shrink-0" />
              <span>{ctxErr}</span>
            </Alert>
          ) : null}

          <Separator className="my-1" />

          {/* Updates section */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] font-medium text-foreground">{t.updatesTitle}</span>
                <span className="text-[12px] text-[var(--rr-text-subtle)]">
                  {checkingUpdate
                    ? t.checkingUpdates
                    : updateInfo?.updateAvailable
                      ? t.newVersionAvailable(updateInfo.latestVersion, appVersion)
                      : updateInfo
                        ? t.upToDate(appVersion)
                        : t.currentVersion(appVersion)}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={checkingUpdate || installingUpdate}
                  onClick={() => void onCheckUpdate()}
                >
                  {checkingUpdate ? t.checking : t.checkNow}
                </Button>
                {updateInfo?.updateAvailable && updateInfo.installerUrl && updateInfo.installerName ? (
                  <Button
                    size="sm"
                    disabled={installingUpdate}
                    onClick={() => void onInstallUpdate()}
                  >
                    {installingUpdate ? t.updating : t.updateNow}
                  </Button>
                ) : null}
              </div>
            </div>

            {updateInfo?.updateAvailable && updateInfo.notes ? (
              <div className="max-h-24 overflow-y-auto rounded-[var(--rr-r-8)] border border-[var(--rr-line)] bg-[var(--rr-surface)] p-2.5 text-[11px] whitespace-pre-wrap text-[var(--rr-text-muted)]">
                {updateInfo.notes.slice(0, 600)}
              </div>
            ) : null}

            {updateError ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{updateError}</span>
              </Alert>
            ) : null}
          </div>

          <Separator className="my-1" />

          <div className="flex items-center justify-between gap-4 text-[12px]">
            <div className="flex flex-col gap-0.5">
              <span className="font-medium text-foreground">{t.aboutTitle}</span>
              <span className="text-[var(--rr-text-subtle)]">
                {t.aboutSubtitle(appVersion)}
              </span>
            </div>
            <a
              href="https://github.com/horiumapp/Rustyrar"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[var(--rr-signal)] hover:underline"
            >
              github.com/horiumapp/Rustyrar
            </a>
          </div>
        </FieldGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t.done}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* --- Archive / Folder Info Dialog --- */

interface ArchiveInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: ArchiveListing | null;
  diskPath: string | null;
  diskItemCount: number;
}

export function ArchiveInfoDialog({
  open,
  onOpenChange,
  listing,
  diskPath,
  diskItemCount,
}: ArchiveInfoDialogProps) {
  const { t } = useI18n();

  const ratioPct =
    listing && listing.totalUncompressed > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round((1 - listing.archiveSize / listing.totalUncompressed) * 100),
          ),
        )
      : 0;

  const displayName = listing
    ? basename(listing.archivePath)
    : diskPath === "__COMPUTER__"
      ? t.placeComputer
      : diskPath
        ? basename(diskPath) || diskPath
        : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{listing ? t.infoDialogTitle : t.infoDiskFolderTitle}</DialogTitle>
          <DialogDescription className="truncate">{displayName}</DialogDescription>
        </DialogHeader>

        {listing ? (
          <div className="mt-3 flex flex-col gap-2.5 text-[12.5px]">
            <InfoRow label={t.infoFileName} value={basename(listing.archivePath)} />
            <InfoRow label={t.infoFullPath} value={listing.archivePath} mono />
            <InfoRow label={t.infoFormat} value={listing.formatLabel} />
            <InfoRow label={t.infoArchiveSize} value={formatBytes(listing.archiveSize)} />
            <InfoRow label={t.infoUncompressedSize} value={formatBytes(listing.totalUncompressed)} />
            <InfoRow label={t.infoCompressionRatio} value={`${ratioPct}%`} />
            <InfoRow
              label={t.infoFilesFolders}
              value={`${listing.entryCount} ${t.filesUnit}, ${listing.folderCount} ${t.typeFolder.toLowerCase()}(s)`}
            />
            <InfoRow
              label={t.infoEncryption}
              value={listing.hasEncryptedEntries ? t.infoEncryptedYes : t.infoEncryptedNo}
            />
          </div>
        ) : diskPath ? (
          <div className="mt-3 flex flex-col gap-2.5 text-[12.5px]">
            <InfoRow label={t.infoFileName} value={displayName} />
            <InfoRow
              label={t.infoFullPath}
              value={diskPath === "__COMPUTER__" ? t.placeComputer : diskPath}
              mono
            />
            <InfoRow label={t.infoVisibleItems} value={String(diskItemCount)} />
          </div>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t.close}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="grid grid-cols-[136px_1fr] items-start gap-2 border-b border-[var(--rr-line)] pb-1.5 last:border-b-0">
      <span className="text-[var(--rr-text-subtle)]">{label}</span>
      <span className={mono ? "break-all font-mono text-[11.5px] text-foreground" : "text-foreground"}>
        {value}
      </span>
    </div>
  );
}
