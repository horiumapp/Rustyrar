import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Locale = "pt-BR" | "en";

const LOCALE_STORAGE_KEY = "rustyrar.locale";

export function getStoredLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "pt-BR" || saved === "en") return saved;
  } catch {
    // Ignore storage errors outside browser context
  }
  return "pt-BR";
}

const en = {
  // TitleBar
  themeLight: "Theme: Light",
  themeDark: "Theme: Dark",
  themeGray: "Theme: Soft Gray",
  backTooltip: "Back (Alt+Left)",
  backAria: "Back",
  forwardTooltip: "Forward (Alt+Right)",
  forwardAria: "Forward",
  upTooltip: "Up one folder (Backspace)",
  upAria: "Up",
  filterPlaceholder: "Filter entries",
  clearFilterAria: "Clear filter",
  updateAvailableTooltip: (ver: string) => `Update available: v${ver}`,
  updateBadge: (ver: string) => `Update v${ver}`,
  settings: "Settings",
  minimize: "Minimize",
  maximize: "Maximize",
  close: "Close",

  // Sidebar
  sidebarNavAria: "Sidebar navigation",
  placesHeader: "Places",
  expandSidebar: "Expand sidebar",
  collapseSidebar: "Collapse sidebar",
  toggleSidebar: "Toggle sidebar (Ctrl+B)",
  showSidebar: "Show sidebar",
  quickAccessAria: "Quick access",
  placeComputer: "This PC",
  localDrive: "Local Disk",
  placeHome: "Home",
  placeDesktop: "Desktop",
  placeDownloads: "Downloads",
  placeDocuments: "Documents",
  archiveScopeHeader: "Archive scope",
  allEntries: "All entries",
  foldersOnly: "Folders only",
  filesOnly: "Files only",
  encryptedOnly: "Encrypted",
  recentArchivesHeader: "Recent archives",

  // Toolbar
  currentLocationAria: "Current location",
  noArchiveOpen: "No archive open",
  password: "Password",
  openArchive: "Open archive",
  createArchive: "Create archive",
  compressCount: (count: number) => `Compress (${count})`,
  extractSelectedCount: (count: number) => `Extract selected (${count})`,
  extractToFolder: "Extract to folder",
  extractHere: "Extract here",
  extractToEllipsis: "Extract to…",
  test: "Test",
  preview: "Preview",
  previewTooltip: "Toggle Quick Look preview (Space)",

  // ArchiveTable
  emptyTitle: "Open or drop an archive",
  emptyDescription:
    "Inspect .zip, .rar, .7z, .tar.gz, and .zst archives, preview files before extracting, or drop local folders to compress them.",
  dropOverlayEmpty: "Drop to open archive or compress files",
  dropOverlayMain: "Drop files to compress, or drop an archive to open",
  colName: "Name",
  colSize: "Size",
  colPacked: "Packed",
  colType: "Type",
  colRatio: "Ratio",
  colModified: "Modified",
  colMethod: "Method",
  explorerItemsAria: "Explorer items",
  noMatchingEntries: "No matching entries",
  folderIsEmpty: "Folder is empty",
  noMatchingDesc: "Clear the filter or change archive scope in the sidebar.",
  archiveFolderEmptyDesc: "This folder inside the archive contains no files.",
  diskFolderEmptyDesc: "No files match the current filter in this directory.",
  encryptedEntryAria: "Encrypted entry",
  typeFolder: "Folder",
  typeArchive: "Archive",
  typeFile: "File",
  typeDisk: "Disk",
  ctxOpenFolder: "Open folder",
  ctxCopyArchivePath: "Copy archive path",
  ctxSelect: "Select",
  ctxCompressWith: "Compress with RustyRAR…",
  ctxCopyPath: "Copy path",

  // PreviewPane
  previewPaneAria: "Preview pane",
  closePreviewAria: "Close preview",
  noFileSelected: "No file selected",
  noFileSelectedDesc:
    "Select any text, code, or image entry to inspect its contents without extracting.",
  folderInsideArchiveDesc:
    "Folder inside archive. Double-click to open or extract this folder directly.",
  extractFolder: "Extract folder",
  metaSize: "Size",
  metaPacked: "Packed",
  metaRatio: "Ratio",
  metaCrc: "CRC",
  enterPassword: "Enter password",
  truncatedAt512Kb: "Truncated at 512 KB",
  extract: "Extract",

  // OperationCenter
  opCreating: (name: string) => `Creating ${name}`,
  opTesting: (name: string) => `Testing ${name}`,
  opExtracting: (name: string) => `Extracting from ${name}`,
  verbPaused: "paused",
  verbCompressing: "compressing",
  verbTesting: "testing",
  verbExtracting: "extracting",
  doneTitle: (name: string) => `Done — ${name}`,
  cancelledTitle: (name: string) => `Cancelled — ${name}`,
  failedTitle: (name: string) => `Failed — ${name}`,
  pausedBadge: "Paused",
  toDestination: "To:",
  scanningEntries: "Scanning entries…",
  elapsedTime: "Elapsed time",
  timeLeft: "Time left",
  speed: "Speed",
  processed: "Processed",
  filesUnit: "files",
  openApp: "Open app",
  background: "Background",
  resume: "Resume",
  pause: "Pause",
  cancel: "Cancel",
  completedCount: (count: number) => `Completed (${count} files)`,
  verifiedCount: (count: number) => `Verified ${count} files`,
  operationCancelled: "Operation cancelled",
  operationFailed: "Operation failed",
  summaryProcessed: (bytes: string, speed: string, elapsed: string) =>
    `${bytes} at ${speed} in ${elapsed}`,
  summaryVerified: (bytes: string, elapsed: string) => `${bytes} checked in ${elapsed}`,
  openFolder: "Open folder",
  preparingOperation: "Preparing operation…",
  sendToBackgroundAria: "Send to background",
  runInBackgroundTitle: "Run in background",
  showProgressWindowAria: "Show progress window",
  starting: "Starting…",
  dismissNotificationAria: "Dismiss notification",

  // Dialogs - Create
  createDialogDesc:
    "Compress files and folders with multi-threaded workers and optional AES-256 encryption.",
  sourceFilesFolders: (count: number) => `Source files & folders (${count})`,
  addFiles: "Add files",
  addFolders: "Add folders",
  noInputsYet: "No inputs selected yet.",
  removeItemAria: (name: string) => `Remove ${name}`,
  archiveFormat: "Archive format",
  compressionLevel: "Compression level",
  levelStore: "Store (fastest, 0%)",
  levelFast: "Fast",
  levelNormal: "Normal",
  levelMaximum: "Maximum",
  destinationArchive: "Destination archive",
  browseEllipsis: "Browse…",
  aesEncryption: "AES-256 encryption",
  encryptEntriesDesc: "Encrypt archive entries",
  encryptAvailDesc: "Available for ZIP and 7Z",
  enableAesAria: "Enable AES-256 encryption",
  workerThreads: "Worker threads",
  threadsPlaceholder: "0 = Auto",
  encryptionPassword: "Encryption password",
  strongPasswordPlaceholder: "Enter strong password",
  errAddOneInput: "Add at least one file or folder to compress.",
  errChooseOutput: "Choose an output archive path.",
  errEnterAesPassword: "Enter an AES-256 encryption password or turn encryption off.",

  // Dialogs - Extract
  extractDialogTitle: "Extract archive",
  extractSelectedDesc: (count: number) =>
    `Extracting ${count} selected item(s) with Zip-Slip path sanitization.`,
  extractAllDesc: (name: string) => `Extracting all files from ${name}.`,
  extractionMode: "Extraction mode",
  modeCustom: "Extract to custom path",
  modeToFolder: "Extract to archive folder",
  modeHere: "Extract here (beside archive)",
  destinationFolder: "Destination folder",
  extractFilesToTitle: "Extract files to",
  passwordIfEncrypted: "Password (if encrypted)",
  leaveBlankPlaceholder: "Leave blank if unencrypted",
  overwriteExisting: "Overwrite existing files",
  overwritePolicyLabel: "If destination file exists",
  policyOverwrite: "Overwrite existing",
  policySkip: "Skip existing",
  policyRename: "Auto-rename new file",
  extractFiles: "Extract files",

  // Dialogs - Password
  passwordRequiredTitle: "Password required",
  passwordRequiredDesc: (name: string) =>
    `Enter the password for ${name} to decrypt its contents.`,
  unlockArchive: "Unlock archive",

  // Dialogs - Settings
  settingsDesc:
    "Customize appearance, row density, language, and Windows Explorer shell integration.",
  colorTheme: "Color theme",
  themeOptionLight: "Light (Fluent)",
  themeOptionDark: "Dark (Near-black)",
  themeOptionGray: "Soft gray (Classic dark)",
  listDensity: "List density",
  densityCompact: "Compact (24 px)",
  densityStandard: "Standard (32 px)",
  densityComfortable: "Comfortable (40 px)",
  languageLabel: "Language",
  langPtBr: "Português (Brasil)",
  langEn: "English",
  contextMenuTitle: "Windows Explorer context menu",
  contextMenuDesc:
    'Adds "Compress with RustyRAR" and "Extract Here" to right-click menus under current user (HKCU, reversible, no admin required).',
  enableContextMenuAria: "Enable Windows Explorer context menu",
  soundTitle: "Completion sound",
  soundDesc: "Play a gentle chime when compressing, extracting, or testing finishes.",
  enableSoundAria: "Enable completion sound",
  testSound: "Test",
  updatesTitle: "Updates",
  checkingUpdates: "Checking GitHub Releases for updates…",
  newVersionAvailable: (latest: string, current: string) =>
    `New version available: v${latest} (installed: v${current})`,
  upToDate: (ver: string) => `You are up to date (v${ver})`,
  currentVersion: (ver: string) => `Current version: v${ver}`,
  checking: "Checking…",
  checkNow: "Check now",
  updating: "Updating…",
  updateNow: "Update now",
  aboutTitle: "About RustyRAR",
  aboutSubtitle: (ver: string) => `Version ${ver}, by Horium App`,
  done: "Done",

  // App.tsx
  incorrectPasswordRetry: "Incorrect password. Try again.",
  incorrectPassword: "Incorrect password.",
  dismiss: "Dismiss",
  statusArchiveItems: (visible: number, files: number, folders: number) =>
    `${visible} items (${files} files, ${folders} folders)`,
  statusDiskItems: (count: number) => `${count} items`,
  statusSelected: (count: number, size: string) => `${count} selected (${size})`,
  statusReady: "Ready",
  statusArchiveSummary: (archiveSize: string, uncompressed: string) =>
    `Archive: ${archiveSize} · Uncompressed: ${uncompressed}`,
  statusDragHint: "Drag files here to compress or extract",
  destinationItemsLabel: (count: number, format: string) => `${count} item(s) · ${format}`,

  // Native File Dialogs (tauri.ts)
  dialogArchivesFilter: "Archives",
  dialogSelectFoldersCompress: "Select folders to compress",
  dialogSelectFilesCompress: "Select files to compress",
  dialogSelectExtractFolder: "Select extraction folder",
  dialogFormatArchiveFilter: (ext: string) => `${ext.toUpperCase()} Archive`,

  // MenuBar
  menuFile: "File",
  menuCommands: "Commands",
  menuTools: "Tools",
  menuFavorites: "Favorites",
  menuOptions: "Options",
  menuHelp: "Help",
  changeDrive: "Change drive",
  setPassword: "Set default password",
  copyFullNames: "Copy full names to clipboard",
  selectAll: "Select all",
  invertSelection: "Invert selection",
  exitApp: "Exit",
  addFilesToArchive: "Add files to archive",
  extractToSpecified: "Extract to specified folder",
  extractWithoutConfirm: "Extract here (without confirmation)",
  testArchivedFiles: "Test archived files",
  viewFile: "View file",
  findFiles: "Find files",
  showInfo: "Show information",
  openInExplorer: "Open folder in Explorer",
  addToFavorites: "Add to favorites",
  clearFavorites: "Clear favorites",
  noFavoritesYet: "No favorites saved yet",
  clearHistory: "Clear recent history",
  checkUpdates: "Check for updates",

  // Large Toolbar Ribbon
  btnAdd: "Add",
  btnExtractTo: "Extract To",
  btnExtractHere: "Extract Here",
  btnTest: "Test",
  btnView: "View",
  btnFind: "Find",
  btnInfo: "Info",
  btnOpen: "Open",

  // Archive Info Dialog
  infoDialogTitle: "Archive information",
  infoDiskFolderTitle: "Folder information",
  infoFileName: "Name",
  infoFullPath: "Full path",
  infoFormat: "Format",
  infoArchiveSize: "Packed size",
  infoUncompressedSize: "Uncompressed size",
  infoCompressionRatio: "Compression ratio",
  infoFilesFolders: "Contents",
  infoEncryption: "Encryption",
  infoEncryptedYes: "AES-256 / Password protected",
  infoEncryptedNo: "Unencrypted",
  infoVisibleItems: "Visible items",
};

export type Translations = typeof en;

const ptBR: Translations = {
  // TitleBar
  themeLight: "Tema: Claro",
  themeDark: "Tema: Escuro",
  themeGray: "Tema: Cinza Suave",
  backTooltip: "Voltar (Alt+Seta Esquerda)",
  backAria: "Voltar",
  forwardTooltip: "Avançar (Alt+Seta Direita)",
  forwardAria: "Avançar",
  upTooltip: "Pasta acima (Backspace)",
  upAria: "Acima",
  filterPlaceholder: "Filtrar itens",
  clearFilterAria: "Limpar filtro",
  updateAvailableTooltip: (ver: string) => `Atualização disponível: v${ver}`,
  updateBadge: (ver: string) => `Atualizar v${ver}`,
  settings: "Configurações",
  minimize: "Minimizar",
  maximize: "Maximizar",
  close: "Fechar",

  // Sidebar
  sidebarNavAria: "Navegação lateral",
  placesHeader: "Locais",
  expandSidebar: "Expandir barra lateral",
  collapseSidebar: "Recolher barra lateral",
  toggleSidebar: "Alternar barra lateral (Ctrl+B)",
  showSidebar: "Mostrar barra lateral",
  quickAccessAria: "Acesso rápido",
  placeComputer: "Este Computador",
  localDrive: "Disco Local",
  placeHome: "Início",
  placeDesktop: "Área de Trabalho",
  placeDownloads: "Downloads",
  placeDocuments: "Documentos",
  archiveScopeHeader: "Escopo do arquivo",
  allEntries: "Todos os itens",
  foldersOnly: "Apenas pastas",
  filesOnly: "Apenas arquivos",
  encryptedOnly: "Criptografados",
  recentArchivesHeader: "Arquivos recentes",

  // Toolbar
  currentLocationAria: "Localização atual",
  noArchiveOpen: "Nenhum arquivo aberto",
  password: "Senha",
  openArchive: "Abrir arquivo",
  createArchive: "Criar arquivo",
  compressCount: (count: number) => `Compactar (${count})`,
  extractSelectedCount: (count: number) => `Extrair selecionados (${count})`,
  extractToFolder: "Extrair para pasta",
  extractHere: "Extrair aqui",
  extractToEllipsis: "Extrair para…",
  test: "Testar",
  preview: "Visualizar",
  previewTooltip: "Alternar visualização rápida (Espaço)",

  // ArchiveTable
  emptyTitle: "Abra ou solte um arquivo compactado",
  emptyDescription:
    "Inspecione arquivos .zip, .rar, .7z, .tar.gz e .zst, visualize conteúdos antes de extrair ou solte pastas locais para compactar.",
  dropOverlayEmpty: "Solte para abrir arquivo ou compactar itens",
  dropOverlayMain: "Solte arquivos para compactar ou um pacote para abrir",
  colName: "Nome",
  colSize: "Tamanho",
  colPacked: "Compactado",
  colType: "Tipo",
  colRatio: "Taxa",
  colModified: "Modificado",
  colMethod: "Método",
  explorerItemsAria: "Itens do explorador",
  noMatchingEntries: "Nenhum item correspondente",
  folderIsEmpty: "Pasta vazia",
  noMatchingDesc: "Limpe o filtro ou altere o escopo do arquivo na barra lateral.",
  archiveFolderEmptyDesc: "Esta pasta dentro do pacote não contém arquivos.",
  diskFolderEmptyDesc: "Nenhum arquivo corresponde ao filtro atual neste diretório.",
  encryptedEntryAria: "Item criptografado",
  typeFolder: "Pasta",
  typeArchive: "Pacote",
  typeFile: "Arquivo",
  typeDisk: "Disco",
  ctxOpenFolder: "Abrir pasta",
  ctxCopyArchivePath: "Copiar caminho interno",
  ctxSelect: "Selecionar",
  ctxCompressWith: "Compactar com RustyRAR…",
  ctxCopyPath: "Copiar caminho",

  // PreviewPane
  previewPaneAria: "Painel de visualização",
  closePreviewAria: "Fechar visualização",
  noFileSelected: "Nenhum arquivo selecionado",
  noFileSelectedDesc:
    "Selecione qualquer arquivo de texto, código ou imagem para inspecionar sem extrair.",
  folderInsideArchiveDesc:
    "Pasta dentro do pacote. Dê um duplo clique para abrir ou extraia esta pasta diretamente.",
  extractFolder: "Extrair pasta",
  metaSize: "Tamanho",
  metaPacked: "Compactado",
  metaRatio: "Taxa",
  metaCrc: "CRC",
  enterPassword: "Digitar senha",
  truncatedAt512Kb: "Truncado em 512 KB",
  extract: "Extrair",

  // OperationCenter
  opCreating: (name: string) => `Criando ${name}`,
  opTesting: (name: string) => `Testando ${name}`,
  opExtracting: (name: string) => `Extraindo de ${name}`,
  verbPaused: "pausado",
  verbCompressing: "compactando",
  verbTesting: "testando",
  verbExtracting: "extraindo",
  doneTitle: (name: string) => `Concluído — ${name}`,
  cancelledTitle: (name: string) => `Cancelado — ${name}`,
  failedTitle: (name: string) => `Falhou — ${name}`,
  pausedBadge: "Pausado",
  toDestination: "Para:",
  scanningEntries: "Analisando itens…",
  elapsedTime: "Tempo decorrido",
  timeLeft: "Tempo restante",
  speed: "Velocidade",
  processed: "Processado",
  filesUnit: "arquivos",
  openApp: "Abrir app",
  background: "Segundo plano",
  resume: "Retomar",
  pause: "Pausar",
  cancel: "Cancelar",
  completedCount: (count: number) => `Concluído (${count} arquivos)`,
  verifiedCount: (count: number) => `${count} arquivos verificados`,
  operationCancelled: "Operação cancelada",
  operationFailed: "Falha na operação",
  summaryProcessed: (bytes: string, speed: string, elapsed: string) =>
    `${bytes} a ${speed} em ${elapsed}`,
  summaryVerified: (bytes: string, elapsed: string) => `${bytes} verificados em ${elapsed}`,
  openFolder: "Abrir pasta",
  preparingOperation: "Preparando operação…",
  sendToBackgroundAria: "Enviar para segundo plano",
  runInBackgroundTitle: "Executar em segundo plano",
  showProgressWindowAria: "Mostrar janela de progresso",
  starting: "Iniciando…",
  dismissNotificationAria: "Dispensar notificação",

  // Dialogs - Create
  createDialogDesc:
    "Compacte arquivos e pastas com múltiplos núcleos e criptografia AES-256 opcional.",
  sourceFilesFolders: (count: number) => `Arquivos e pastas de origem (${count})`,
  addFiles: "Adicionar arquivos",
  addFolders: "Adicionar pastas",
  noInputsYet: "Nenhum item selecionado ainda.",
  removeItemAria: (name: string) => `Remover ${name}`,
  archiveFormat: "Formato do arquivo",
  compressionLevel: "Nível de compressão",
  levelStore: "Armazenar (mais rápido, 0%)",
  levelFast: "Rápido",
  levelNormal: "Normal",
  levelMaximum: "Máximo",
  destinationArchive: "Arquivo de destino",
  browseEllipsis: "Procurar…",
  aesEncryption: "Criptografia AES-256",
  encryptEntriesDesc: "Criptografar itens do arquivo",
  encryptAvailDesc: "Disponível para ZIP e 7Z",
  enableAesAria: "Ativar criptografia AES-256",
  workerThreads: "Threads de trabalho",
  threadsPlaceholder: "0 = Auto",
  encryptionPassword: "Senha de criptografia",
  strongPasswordPlaceholder: "Digite uma senha forte",
  errAddOneInput: "Adicione pelo menos um arquivo ou pasta para compactar.",
  errChooseOutput: "Escolha um caminho de destino para o arquivo.",
  errEnterAesPassword: "Digite uma senha AES-256 ou desative a criptografia.",

  // Dialogs - Extract
  extractDialogTitle: "Extrair arquivo",
  extractSelectedDesc: (count: number) =>
    `Extraindo ${count} item(ns) selecionado(s) com proteção de caminho Zip-Slip.`,
  extractAllDesc: (name: string) => `Extraindo todos os arquivos de ${name}.`,
  extractionMode: "Modo de extração",
  modeCustom: "Extrair para caminho personalizado",
  modeToFolder: "Extrair para pasta com nome do arquivo",
  modeHere: "Extrair aqui (ao lado do arquivo)",
  destinationFolder: "Pasta de destino",
  extractFilesToTitle: "Extrair arquivos para",
  passwordIfEncrypted: "Senha (se criptografado)",
  leaveBlankPlaceholder: "Deixe em branco se não tiver senha",
  overwriteExisting: "Sobrescrever arquivos existentes",
  overwritePolicyLabel: "Se o arquivo já existir",
  policyOverwrite: "Sobrescrever todos",
  policySkip: "Pular existentes",
  policyRename: "Renomear automaticamente",
  extractFiles: "Extrair arquivos",

  // Dialogs - Password
  passwordRequiredTitle: "Senha necessária",
  passwordRequiredDesc: (name: string) =>
    `Digite a senha de ${name} para descriptografar seu conteúdo.`,
  unlockArchive: "Desbloquear arquivo",

  // Dialogs - Settings
  settingsDesc:
    "Personalize a aparência, densidade da lista, idioma e integração com o Windows Explorer.",
  colorTheme: "Tema de cores",
  themeOptionLight: "Claro (Fluent)",
  themeOptionDark: "Escuro (Quase preto)",
  themeOptionGray: "Cinza suave (Escuro clássico)",
  listDensity: "Densidade da lista",
  densityCompact: "Compacta (24 px)",
  densityStandard: "Padrão (32 px)",
  densityComfortable: "Confortável (40 px)",
  languageLabel: "Idioma",
  langPtBr: "Português (Brasil)",
  langEn: "English",
  contextMenuTitle: "Menu de contexto do Windows Explorer",
  contextMenuDesc:
    'Adiciona "Compactar com RustyRAR" e "Extrair Aqui" ao menu de clique direito do usuário atual (HKCU, reversível, sem exigir administrador).',
  enableContextMenuAria: "Ativar menu de contexto do Windows Explorer",
  soundTitle: "Som ao concluir operação",
  soundDesc: "Toca um aviso sonoro suave ao finalizar compactação, extração ou teste.",
  enableSoundAria: "Ativar som ao concluir operação",
  testSound: "Testar",
  updatesTitle: "Atualizações",
  checkingUpdates: "Verificando atualizações no GitHub Releases…",
  newVersionAvailable: (latest: string, current: string) =>
    `Nova versão disponível: v${latest} (instalada: v${current})`,
  upToDate: (ver: string) => `Você está atualizado (v${ver})`,
  currentVersion: (ver: string) => `Versão atual: v${ver}`,
  checking: "Verificando…",
  checkNow: "Verificar agora",
  updating: "Atualizando…",
  updateNow: "Atualizar agora",
  aboutTitle: "Sobre o RustyRAR",
  aboutSubtitle: (ver: string) => `Versão ${ver}, por Horium App`,
  done: "Concluído",

  // App.tsx
  incorrectPasswordRetry: "Senha incorreta. Tente novamente.",
  incorrectPassword: "Senha incorreta.",
  dismiss: "Fechar",
  statusArchiveItems: (visible: number, files: number, folders: number) =>
    `${visible} itens (${files} arquivos, ${folders} pastas)`,
  statusDiskItems: (count: number) => `${count} itens`,
  statusSelected: (count: number, size: string) => `${count} selecionado(s) (${size})`,
  statusReady: "Pronto",
  statusArchiveSummary: (archiveSize: string, uncompressed: string) =>
    `Arquivo: ${archiveSize} · Descompactado: ${uncompressed}`,
  statusDragHint: "Arraste arquivos aqui para compactar ou extrair",
  destinationItemsLabel: (count: number, format: string) => `${count} item(ns) · ${format}`,

  // Native File Dialogs (tauri.ts)
  dialogArchivesFilter: "Arquivos compactados",
  dialogSelectFoldersCompress: "Selecionar pastas para compactar",
  dialogSelectFilesCompress: "Selecionar arquivos para compactar",
  dialogSelectExtractFolder: "Selecionar pasta de destino",
  dialogFormatArchiveFilter: (ext: string) => `Arquivo ${ext.toUpperCase()}`,

  // MenuBar
  menuFile: "Arquivo",
  menuCommands: "Comandos",
  menuTools: "Ferramentas",
  menuFavorites: "Favoritos",
  menuOptions: "Opções",
  menuHelp: "Ajuda",
  changeDrive: "Mudar unidade",
  setPassword: "Definir senha",
  copyFullNames: "Copiar caminhos completos",
  selectAll: "Selecionar tudo",
  invertSelection: "Inverter seleção",
  exitApp: "Sair",
  addFilesToArchive: "Adicionar arquivos ao pacote",
  extractToSpecified: "Extrair para pasta especificada",
  extractWithoutConfirm: "Extrair aqui (sem confirmação)",
  testArchivedFiles: "Testar arquivos compactados",
  viewFile: "Visualizar arquivo",
  findFiles: "Localizar arquivos",
  showInfo: "Mostrar informações",
  openInExplorer: "Abrir pasta no Explorer",
  addToFavorites: "Adicionar aos favoritos",
  clearFavorites: "Limpar favoritos",
  noFavoritesYet: "Nenhum favorito salvo",
  clearHistory: "Limpar histórico recente",
  checkUpdates: "Verificar atualizações",

  // Large Toolbar Ribbon
  btnAdd: "Adicionar",
  btnExtractTo: "Extrair para",
  btnExtractHere: "Extrair aqui",
  btnTest: "Testar",
  btnView: "Visualizar",
  btnFind: "Localizar",
  btnInfo: "Info",
  btnOpen: "Abrir",

  // Archive Info Dialog
  infoDialogTitle: "Informações do arquivo",
  infoDiskFolderTitle: "Informações da pasta",
  infoFileName: "Nome",
  infoFullPath: "Caminho completo",
  infoFormat: "Formato",
  infoArchiveSize: "Tamanho compactado",
  infoUncompressedSize: "Tamanho original",
  infoCompressionRatio: "Taxa de compressão",
  infoFilesFolders: "Conteúdo",
  infoEncryption: "Criptografia",
  infoEncryptedYes: "AES-256 / Protegido por senha",
  infoEncryptedNo: "Sem criptografia",
  infoVisibleItems: "Itens visíveis",
};

const DICTIONARIES: Record<Locale, Translations> = {
  "pt-BR": ptBR,
  en,
};

export function getTranslations(locale?: Locale): Translations {
  return DICTIONARIES[locale ?? getStoredLocale()];
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "pt-BR",
  setLocale: () => {},
  t: ptBR,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => getStoredLocale());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t: DICTIONARIES[locale] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
