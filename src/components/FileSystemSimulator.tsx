'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFileSystemStore, FileNode } from '@/stores/fileSystemStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger, ContextMenuSeparator } from '@/components/ui/context-menu';
import { toast } from 'sonner';
import {
  Folder, FolderOpen, FileText, Image as ImageIcon, Music, Video, File, Archive,
  Plus, FolderPlus, Copy, Scissors, ClipboardPaste, Trash2, PenLine,
  LayoutGrid, List, ChevronRight, ChevronDown, Home, FilePlus,
  Presentation, FileSpreadsheet, Code, Info,
} from 'lucide-react';

function getFileIcon(node: FileNode, size = 'w-8 h-8') {
  if (node.type === 'folder') {
    return <Folder className={`${size} text-amber-500`} />;
  }
  const ext = node.extension?.toLowerCase();
  switch (ext) {
    case 'txt': case 'docx': case 'pdf': return <FileText className={`${size} text-blue-500`} />;
    case 'xlsx': return <FileSpreadsheet className={`${size} text-green-500`} />;
    case 'pptx': return <Presentation className={`${size} text-orange-500`} />;
    case 'jpg': case 'png': case 'gif': case 'bmp': return <ImageIcon className={`${size} text-purple-500`} />;
    case 'mp3': case 'wav': case 'ogg': return <Music className={`${size} text-cyan-500`} />;
    case 'mp4': case 'avi': case 'mkv': return <Video className={`${size} text-rose-500`} />;
    case 'zip': case 'rar': case '7z': return <Archive className={`${size} text-amber-600`} />;
    case 'py': case 'js': case 'html': case 'css': return <Code className={`${size} text-sky-500`} />;
    default: return <File className={`${size} text-gray-400`} />;
  }
}

function getFileTypeLabel(node: FileNode): string {
  if (node.type === 'folder') return 'Папка';
  const ext = node.extension?.toLowerCase();
  const map: Record<string, string> = {
    'txt': 'Текстовый файл', 'docx': 'Документ Word', 'pdf': 'PDF-документ',
    'xlsx': 'Таблица Excel', 'pptx': 'Презентация', 'jpg': 'Изображение JPEG',
    'png': 'Изображение PNG', 'gif': 'Анимация GIF', 'mp3': 'Аудиофайл MP3',
    'wav': 'Аудиофайл WAV', 'mp4': 'Видеофайл MP4', 'avi': 'Видеофайл AVI',
    'zip': 'Архив ZIP', 'rar': 'Архив RAR', 'py': 'Программа Python',
  };
  return map[ext || ''] || `Файл .${ext || '?'}`;
}

const fileExtensions = [
  { value: 'txt', label: '.txt — Текстовый файл' },
  { value: 'docx', label: '.docx — Документ Word' },
  { value: 'pdf', label: '.pdf — PDF' },
  { value: 'xlsx', label: '.xlsx — Таблица' },
  { value: 'pptx', label: '.pptx — Презентация' },
  { value: 'jpg', label: '.jpg — Изображение' },
  { value: 'png', label: '.png — Изображение' },
  { value: 'gif', label: '.gif — Анимация' },
  { value: 'mp3', label: '.mp3 — Аудио' },
  { value: 'wav', label: '.wav — Аудио' },
  { value: 'mp4', label: '.mp4 — Видео' },
  { value: 'zip', label: '.zip — Архив' },
  { value: 'py', label: '.py — Программа' },
];

function FolderTree({ onNavigate }: { onNavigate: (id: string | null) => void }) {
  const { files, currentFolderId, expandedFolders, toggleFolder, selectedItemId, selectItem } = useFileSystemStore();

  const rootFolders = files.filter((f) => f.type === 'folder' && f.parentId === null);
  const rootFiles = files.filter((f) => f.type === 'file' && f.parentId === null);

  const renderTree = (folders: FileNode[], level: number) => (
    <div>
      {folders.map((folder) => {
        const isExpanded = expandedFolders.has(folder.id);
        const children = files.filter((f) => f.type === 'folder' && f.parentId === folder.id);
        const isActive = currentFolderId === folder.id;
        return (
          <div key={folder.id}>
            <button
              className={`w-full flex items-center gap-1 px-2 py-1 rounded-lg text-sm text-left transition-colors ${
                isActive ? 'bg-emerald-100 text-emerald-800 font-medium' : 'hover:bg-gray-100 text-gray-700'
              }`}
              style={{ paddingLeft: `${level * 16 + 8}px` }}
              onClick={() => onNavigate(folder.id)}
              onDoubleClick={() => toggleFolder(folder.id)}
            >
              {children.length > 0 ? (
                isExpanded ? <ChevronDown className="w-4 h-4 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 flex-shrink-0" />
              ) : (
                <span className="w-4 flex-shrink-0" />
              )}
              {isExpanded ? (
                <FolderOpen className="w-4 h-4 flex-shrink-0 text-amber-500" />
              ) : (
                <Folder className="w-4 h-4 flex-shrink-0 text-amber-500" />
              )}
              <span className="truncate">{folder.name}</span>
            </button>
            {isExpanded && children.length > 0 && renderTree(children, level + 1)}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-1">
      <button
        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm text-left transition-colors ${
          currentFolderId === null ? 'bg-emerald-100 text-emerald-800 font-medium' : 'hover:bg-gray-100 text-gray-700'
        }`}
        onClick={() => onNavigate(null)}
      >
        <Home className="w-4 h-4" />
        <span>Мой компьютер</span>
      </button>
      <div className="border-t pt-1">
        {renderTree(rootFolders, 0)}
      </div>
    </div>
  );
}

export default function FileSystemSimulator() {
  const {
    files, currentFolderId, selectedItemId, clipboard, viewMode,
    createFile, createFolder, deleteItem, copyItem, cutItem,
    pasteItem, renameItem, navigateTo, selectItem, setViewMode,
    getChildren, getItem, getBreadcrumbs, canPaste, getFullPath,
  } = useFileSystemStore();

  const breadcrumbs = getBreadcrumbs();
  const currentItems = getChildren(currentFolderId);
  const selectedItem = selectedItemId ? getItem(selectedItemId) : null;

  // Dialog states
  const [createFileDialog, setCreateFileDialog] = useState(false);
  const [createFolderDialog, setCreateFolderDialog] = useState(false);
  const [renameDialog, setRenameDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [dialogName, setDialogName] = useState('');
  const [dialogExtension, setDialogExtension] = useState('txt');
  const [infoDialog, setInfoDialog] = useState(false);

  function handleCreateFile() {
    if (!dialogName.trim()) return;
    createFile(dialogName.trim(), dialogExtension);
    toast.success(`Файл "${dialogName}.${dialogExtension}" создан!`);
    setCreateFileDialog(false);
    setDialogName('');
    setDialogExtension('txt');
  }

  function handleCreateFolder() {
    if (!dialogName.trim()) return;
    createFolder(dialogName.trim());
    toast.success(`Папка "${dialogName}" создана!`);
    setCreateFolderDialog(false);
    setDialogName('');
  }

  function handleRename() {
    if (!dialogName.trim() || !selectedItemId) return;
    const item = getItem(selectedItemId);
    if (!item) return;
    const fullName = item.type === 'file' ? `${dialogName}.${item.extension}` : dialogName;
    renameItem(selectedItemId, dialogName.trim());
    toast.success(`Переименовано в "${fullName}"`);
    setRenameDialog(false);
    setDialogName('');
  }

  function handleDelete() {
    if (!selectedItemId) return;
    const item = getItem(selectedItemId);
    deleteItem(selectedItemId);
    toast.success(`"${item?.name}" удалён(а)`);
    setDeleteDialog(false);
  }

  function handlePaste() {
    const success = pasteItem(currentFolderId);
    if (success) {
      const op = clipboard?.operation === 'copy' ? 'Скопировано' : 'Перемещено';
      toast.success(`${op} в текущую папку!`);
    }
  }

  function handleOpenCreateFile() {
    setDialogName('');
    setDialogExtension('txt');
    setCreateFileDialog(true);
  }

  function handleOpenCreateFolder() {
    setDialogName('');
    setCreateFolderDialog(true);
  }

  function handleOpenRename() {
    if (!selectedItem) return;
    setDialogName(selectedItem.name);
    setRenameDialog(true);
  }

  function handleDoubleClick(item: FileNode) {
    if (item.type === 'folder') {
      navigateTo(item.id);
    }
  }

  function openContextMenuDelete() {
    if (!selectedItemId) return;
    setDeleteDialog(true);
  }

  function openContextMenuInfo() {
    if (!selectedItemId) return;
    setInfoDialog(true);
  }

  const folders = currentItems.filter((f) => f.type === 'folder');
  const itemsFiles = currentItems.filter((f) => f.type === 'file');

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <Card className="border-2 border-emerald-200">
        <CardContent className="p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleOpenCreateFile} className="gap-1.5 border-emerald-300 hover:bg-emerald-50">
              <FilePlus className="w-4 h-4" />
              <span className="hidden sm:inline">Создать файл</span>
            </Button>
            <Button size="sm" variant="outline" onClick={handleOpenCreateFolder} className="gap-1.5 border-emerald-300 hover:bg-emerald-50">
              <FolderPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Создать папку</span>
            </Button>
            <div className="h-6 w-px bg-gray-200" />
            <Button
              size="sm" variant="outline" onClick={() => selectedItemId && copyItem(selectedItemId)}
              disabled={!selectedItemId} className="gap-1.5"
            >
              <Copy className="w-4 h-4" />
              <span className="hidden sm:inline">Копировать</span>
            </Button>
            <Button
              size="sm" variant="outline" onClick={() => selectedItemId && cutItem(selectedItemId)}
              disabled={!selectedItemId} className="gap-1.5"
            >
              <Scissors className="w-4 h-4" />
              <span className="hidden sm:inline">Вырезать</span>
            </Button>
            <Button
              size="sm" variant="outline" onClick={handlePaste}
              disabled={!canPaste()} className="gap-1.5"
            >
              <ClipboardPaste className="w-4 h-4" />
              <span className="hidden sm:inline">Вставить</span>
            </Button>
            <div className="h-6 w-px bg-gray-200" />
            <Button
              size="sm" variant="outline" onClick={handleOpenRename}
              disabled={!selectedItemId} className="gap-1.5"
            >
              <PenLine className="w-4 h-4" />
              <span className="hidden sm:inline">Переименовать</span>
            </Button>
            <Button
              size="sm" variant="outline" onClick={() => selectedItemId && setDeleteDialog(true)}
              disabled={!selectedItemId} className="gap-1.5 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Удалить</span>
            </Button>
            <div className="flex-1" />
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
              <Button
                size="sm" variant={viewMode === 'grid' ? 'default' : 'ghost'}
                onClick={() => setViewMode('grid')}
                className="h-7 w-7 p-0"
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                size="sm" variant={viewMode === 'list' ? 'default' : 'ghost'}
                onClick={() => setViewMode('list')}
                className="h-7 w-7 p-0"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main area */}
      <div className="grid md:grid-cols-[240px_1fr] gap-3">
        {/* Sidebar */}
        <Card className="border-2 border-gray-200">
          <CardContent className="p-3">
            <h3 className="text-sm font-bold text-gray-500 mb-2 px-2">ПАПКИ</h3>
            <div className="max-h-[400px] overflow-y-auto">
              <FolderTree onNavigate={navigateTo} />
            </div>
          </CardContent>
        </Card>

        {/* Content */}
        <Card className="border-2 border-gray-200">
          <CardContent className="p-3">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-1 mb-3 flex-wrap bg-gray-50 rounded-lg p-2 border">
              {breadcrumbs.map((crumb, idx) => (
                <div key={crumb.id ?? 'root'} className="flex items-center gap-1">
                  {idx > 0 && <ChevronRight className="w-3 h-3 text-gray-400 flex-shrink-0" />}
                  <button
                    onClick={() => navigateTo(crumb.id)}
                    className={`text-sm px-1.5 py-0.5 rounded hover:bg-emerald-100 transition-colors ${
                      idx === breadcrumbs.length - 1 ? 'font-medium text-emerald-700' : 'text-gray-600'
                    }`}
                  >
                    {crumb.name}
                  </button>
                </div>
              ))}
            </div>

            {/* Context menu wrapper for content area */}
            <ContextMenu>
              <ContextMenuTrigger>
                <div
                  className="min-h-[300px] max-h-[400px] overflow-y-auto rounded-lg border-2 border-dashed border-gray-200 bg-white p-3"
                  onClick={() => selectItem(null)}
                >
                  <AnimatePresence mode="popLayout">
                    {currentItems.length === 0 ? (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center py-16 text-gray-400"
                      >
                        <Folder className="w-16 h-16 mb-3 opacity-30" />
                        <p className="text-sm">Папка пуста</p>
                        <p className="text-xs mt-1">Создайте файл или папку</p>
                      </motion.div>
                    ) : viewMode === 'grid' ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {currentItems.map((item) => (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ContextMenu>
                              <ContextMenuTrigger>
                                <button
                                  className={`w-full flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
                                    selectedItemId === item.id
                                      ? 'bg-emerald-100 ring-2 ring-emerald-400 shadow-md'
                                      : 'hover:bg-gray-50 hover:shadow-sm'
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectItem(item.id);
                                  }}
                                  onDoubleClick={() => handleDoubleClick(item)}
                                >
                                  {getFileIcon(item)}
                                  <span className="text-xs text-center break-all leading-tight line-clamp-2">
                                    {item.type === 'file' && item.extension
                                      ? `${item.name}.${item.extension}`
                                      : item.name}
                                  </span>
                                </button>
                              </ContextMenuTrigger>
                              <ContextMenuContent>
                                {item.type === 'folder' && (
                                  <ContextMenuItem onClick={() => navigateTo(item.id)}>
                                    <Folder className="w-4 h-4 mr-2" /> Открыть
                                  </ContextMenuItem>
                                )}
                                <ContextMenuItem onClick={() => { selectItem(item.id); copyItem(item.id); }}>
                                  <Copy className="w-4 h-4 mr-2" /> Копировать
                                </ContextMenuItem>
                                <ContextMenuItem onClick={() => { selectItem(item.id); cutItem(item.id); }}>
                                  <Scissors className="w-4 h-4 mr-2" /> Вырезать
                                </ContextMenuItem>
                                <ContextMenuSeparator />
                                <ContextMenuItem onClick={() => { selectItem(item.id); setRenameDialog(true); setDialogName(item.name); }}>
                                  <PenLine className="w-4 h-4 mr-2" /> Переименовать
                                </ContextMenuItem>
                                <ContextMenuItem onClick={() => { selectItem(item.id); setDeleteDialog(true); }} className="text-red-600">
                                  <Trash2 className="w-4 h-4 mr-2" /> Удалить
                                </ContextMenuItem>
                                <ContextMenuSeparator />
                                <ContextMenuItem onClick={() => { selectItem(item.id); setInfoDialog(true); }}>
                                  <Info className="w-4 h-4 mr-2" /> Свойства
                                </ContextMenuItem>
                              </ContextMenuContent>
                            </ContextMenu>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {/* List header */}
                        <div className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-gray-500 border-b">
                          <span className="flex-1">ИМЯ</span>
                          <span className="w-36 hidden sm:block">ТИП</span>
                        </div>
                        {currentItems.map((item) => (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ duration: 0.15 }}
                          >
                            <ContextMenu>
                              <ContextMenuTrigger>
                                <button
                                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                                    selectedItemId === item.id
                                      ? 'bg-emerald-100 ring-1 ring-emerald-400'
                                      : 'hover:bg-gray-50'
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectItem(item.id);
                                  }}
                                  onDoubleClick={() => handleDoubleClick(item)}
                                >
                                  {getFileIcon(item, 'w-5 h-5')}
                                  <span className="flex-1 text-left text-sm truncate">
                                    {item.type === 'file' && item.extension
                                      ? `${item.name}.${item.extension}`
                                      : item.name}
                                  </span>
                                  <span className="w-36 text-xs text-gray-500 hidden sm:block">
                                    {getFileTypeLabel(item)}
                                  </span>
                                </button>
                              </ContextMenuTrigger>
                              <ContextMenuContent>
                                {item.type === 'folder' && (
                                  <ContextMenuItem onClick={() => navigateTo(item.id)}>
                                    <Folder className="w-4 h-4 mr-2" /> Открыть
                                  </ContextMenuItem>
                                )}
                                <ContextMenuItem onClick={() => { selectItem(item.id); copyItem(item.id); }}>
                                  <Copy className="w-4 h-4 mr-2" /> Копировать
                                </ContextMenuItem>
                                <ContextMenuItem onClick={() => { selectItem(item.id); cutItem(item.id); }}>
                                  <Scissors className="w-4 h-4 mr-2" /> Вырезать
                                </ContextMenuItem>
                                <ContextMenuSeparator />
                                <ContextMenuItem onClick={() => { selectItem(item.id); setRenameDialog(true); setDialogName(item.name); }}>
                                  <PenLine className="w-4 h-4 mr-2" /> Переименовать
                                </ContextMenuItem>
                                <ContextMenuItem onClick={() => { selectItem(item.id); setDeleteDialog(true); }} className="text-red-600">
                                  <Trash2 className="w-4 h-4 mr-2" /> Удалить
                                </ContextMenuItem>
                                <ContextMenuSeparator />
                                <ContextMenuItem onClick={() => { selectItem(item.id); setInfoDialog(true); }}>
                                  <Info className="w-4 h-4 mr-2" /> Свойства
                                </ContextMenuItem>
                              </ContextMenuContent>
                            </ContextMenu>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem onClick={handleOpenCreateFile}>
                  <FilePlus className="w-4 h-4 mr-2" /> Создать файл
                </ContextMenuItem>
                <ContextMenuItem onClick={handleOpenCreateFolder}>
                  <FolderPlus className="w-4 h-4 mr-2" /> Создать папку
                </ContextMenuItem>
                {canPaste() && (
                  <>
                    <ContextMenuSeparator />
                    <ContextMenuItem onClick={handlePaste}>
                      <ClipboardPaste className="w-4 h-4 mr-2" /> Вставить
                    </ContextMenuItem>
                  </>
                )}
              </ContextMenuContent>
            </ContextMenu>

            {/* Status bar */}
            <div className="flex items-center gap-3 mt-3 px-2 text-xs text-gray-500 border-t pt-2">
              <span>{currentItems.length} элемент(ов)</span>
              {selectedItem && (
                <>
                  <span className="text-gray-300">|</span>
                  <span className="text-emerald-600">
                    Выбрано: {selectedItem.type === 'file' && selectedItem.extension
                      ? `${selectedItem.name}.${selectedItem.extension}`
                      : selectedItem.name}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {getFileTypeLabel(selectedItem)}
                  </Badge>
                </>
              )}
              {clipboard && (
                <>
                  <span className="text-gray-300">|</span>
                  <span className="text-amber-600">
                    Буфер: {clipboard.operation === 'copy' ? 'Копирование' : 'Вырезание'}
                  </span>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create File Dialog */}
      <Dialog open={createFileDialog} onOpenChange={setCreateFileDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Создать файл</DialogTitle>
            <DialogDescription>Введите имя и выберите тип файла</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Имя файла</label>
              <Input
                value={dialogName}
                onChange={(e) => setDialogName(e.target.value)}
                placeholder="Например: мой_файл"
                onKeyDown={(e) => e.key === 'Enter' && handleCreateFile()}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Тип файла (расширение)</label>
              <Select value={dialogExtension} onValueChange={setDialogExtension}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fileExtensions.map((ext) => (
                    <SelectItem key={ext.value} value={ext.value}>
                      {ext.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {dialogName && (
              <div className="bg-gray-50 rounded-lg p-3 border">
                <p className="text-sm text-gray-600">Полное имя файла:</p>
                <p className="font-mono font-bold text-emerald-700">{dialogName}.{dialogExtension}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateFileDialog(false)}>Отмена</Button>
            <Button onClick={handleCreateFile} disabled={!dialogName.trim()} className="bg-emerald-600 hover:bg-emerald-700">
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Folder Dialog */}
      <Dialog open={createFolderDialog} onOpenChange={setCreateFolderDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Создать папку</DialogTitle>
            <DialogDescription>Введите имя новой папки</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={dialogName}
              onChange={(e) => setDialogName(e.target.value)}
              placeholder="Например: Проект"
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateFolderDialog(false)}>Отмена</Button>
            <Button onClick={handleCreateFolder} disabled={!dialogName.trim()} className="bg-emerald-600 hover:bg-emerald-700">
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename Dialog */}
      <Dialog open={renameDialog} onOpenChange={setRenameDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Переименовать</DialogTitle>
            <DialogDescription>
              {selectedItem && selectedItem.type === 'file'
                ? 'Введите новое имя файла (без расширения)'
                : 'Введите новое имя папки'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={dialogName}
              onChange={(e) => setDialogName(e.target.value)}
              placeholder="Новое имя"
              onKeyDown={(e) => e.key === 'Enter' && handleRename()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameDialog(false)}>Отмена</Button>
            <Button onClick={handleRename} disabled={!dialogName.trim()} className="bg-emerald-600 hover:bg-emerald-700">
              Переименовать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить {selectedItem?.type === 'folder' ? 'папку' : 'файл'}?</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить «{selectedItem?.type === 'file' && selectedItem?.extension
                ? `${selectedItem?.name}.${selectedItem?.extension}`
                : selectedItem?.name}»?
              {selectedItem?.type === 'folder' && ' Все содержимое папки будет также удалено.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* File Info Dialog */}
      <Dialog open={infoDialog} onOpenChange={setInfoDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Свойства</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-3 py-4">
              <div className="flex items-center gap-3">
                {getFileIcon(selectedItem, 'w-12 h-12')}
                <div>
                  <p className="font-bold text-lg">
                    {selectedItem.type === 'file' && selectedItem.extension
                      ? `${selectedItem.name}.${selectedItem.extension}`
                      : selectedItem.name}
                  </p>
                  <p className="text-sm text-gray-500">{getFileTypeLabel(selectedItem)}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-1.5 border-b">
                  <span className="text-gray-500">Тип:</span>
                  <span className="font-medium">{selectedItem.type === 'folder' ? 'Папка' : 'Файл'}</span>
                </div>
                {selectedItem.type === 'file' && selectedItem.extension && (
                  <div className="flex justify-between py-1.5 border-b">
                    <span className="text-gray-500">Расширение:</span>
                    <Badge variant="outline" className="font-mono">.{selectedItem.extension}</Badge>
                  </div>
                )}
                <div className="flex justify-between py-1.5 border-b">
                  <span className="text-gray-500">Полный путь:</span>
                  <span className="font-mono text-xs text-right max-w-[250px] break-all">
                    {getFullPath(selectedItem.id)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">Дата создания:</span>
                  <span>{new Date(selectedItem.createdAt).toLocaleString('ru-RU')}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
