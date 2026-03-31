import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  parentId: string | null;
  extension?: string;
  createdAt: number;
}

interface ClipboardData {
  fileId: string;
  operation: 'copy' | 'cut';
}

interface FileSystemState {
  files: FileNode[];
  currentFolderId: string | null;
  selectedItemId: string | null;
  clipboard: ClipboardData | null;
  viewMode: 'grid' | 'list';
  expandedFolders: Set<string>;

  // Actions
  createFile: (name: string, extension: string, parentId?: string | null) => string;
  createFolder: (name: string, parentId?: string | null) => string;
  deleteItem: (id: string) => void;
  copyItem: (id: string) => void;
  cutItem: (id: string) => void;
  pasteItem: (targetFolderId: string | null) => boolean;
  renameItem: (id: string, newName: string) => boolean;
  navigateTo: (folderId: string | null) => void;
  selectItem: (id: string | null) => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  toggleFolder: (folderId: string) => void;
  getChildren: (parentId: string | null) => FileNode[];
  getItem: (id: string) => FileNode | undefined;
  getFullPath: (id: string) => string;
  getBreadcrumbs: () => { id: string | null; name: string }[];
  canPaste: () => boolean;
  getAllDescendants: (id: string) => FileNode[];
}

const initialFiles: FileNode[] = [
  { id: 'folder-docs', name: 'Документы', type: 'folder', parentId: null, createdAt: Date.now() },
  { id: 'folder-photos', name: 'Фотографии', type: 'folder', parentId: null, createdAt: Date.now() },
  { id: 'folder-music', name: 'Музыка', type: 'folder', parentId: null, createdAt: Date.now() },
  { id: 'folder-videos', name: 'Видео', type: 'folder', parentId: null, createdAt: Date.now() },
  { id: 'file-readme', name: 'readme', type: 'file', parentId: null, extension: 'txt', createdAt: Date.now() },

  { id: 'file-report', name: 'отчёт', type: 'file', parentId: 'folder-docs', extension: 'docx', createdAt: Date.now() },
  { id: 'file-pres', name: 'презентация', type: 'file', parentId: 'folder-docs', extension: 'pptx', createdAt: Date.now() },
  { id: 'file-table', name: 'таблица', type: 'file', parentId: 'folder-docs', extension: 'xlsx', createdAt: Date.now() },

  { id: 'file-summer', name: 'лето', type: 'file', parentId: 'folder-photos', extension: 'jpg', createdAt: Date.now() },
  { id: 'file-family', name: 'семья', type: 'file', parentId: 'folder-photos', extension: 'png', createdAt: Date.now() },
  { id: 'file-nature', name: 'природа', type: 'file', parentId: 'folder-photos', extension: 'gif', createdAt: Date.now() },

  { id: 'file-song', name: 'песня', type: 'file', parentId: 'folder-music', extension: 'mp3', createdAt: Date.now() },
  { id: 'file-podcast', name: 'подкаст', type: 'file', parentId: 'folder-music', extension: 'wav', createdAt: Date.now() },

  { id: 'file-clip', name: 'клип', type: 'file', parentId: 'folder-videos', extension: 'mp4', createdAt: Date.now() },
  { id: 'file-movie', name: 'фильм', type: 'file', parentId: 'folder-videos', extension: 'avi', createdAt: Date.now() },
];

export const useFileSystemStore = create<FileSystemState>((set, get) => ({
  files: initialFiles,
  currentFolderId: null,
  selectedItemId: null,
  clipboard: null,
  viewMode: 'grid',
  expandedFolders: new Set(),

  createFile: (name: string, extension: string, parentId?: string | null) => {
    const id = uuidv4();
    const newFile: FileNode = {
      id,
      name,
      type: 'file',
      parentId: parentId !== undefined ? parentId : get().currentFolderId,
      extension,
      createdAt: Date.now(),
    };
    set((state) => ({ files: [...state.files, newFile] }));
    return id;
  },

  createFolder: (name: string, parentId?: string | null) => {
    const id = uuidv4();
    const newFolder: FileNode = {
      id,
      name,
      type: 'folder',
      parentId: parentId !== undefined ? parentId : get().currentFolderId,
      createdAt: Date.now(),
    };
    set((state) => ({ files: [...state.files, newFolder] }));
    return id;
  },

  deleteItem: (id: string) => {
    const descendants = get().getAllDescendants(id);
    const idsToDelete = new Set([id, ...descendants.map((d) => d.id)]);
    set((state) => ({
      files: state.files.filter((f) => !idsToDelete.has(f.id)),
      selectedItemId: state.selectedItemId && idsToDelete.has(state.selectedItemId) ? null : state.selectedItemId,
    }));
  },

  copyItem: (id: string) => {
    set({ clipboard: { fileId: id, operation: 'copy' } });
  },

  cutItem: (id: string) => {
    set({ clipboard: { fileId: id, operation: 'cut' } });
  },

  pasteItem: (targetFolderId: string | null) => {
    const { clipboard, files } = get();
    if (!clipboard) return false;

    const sourceItem = files.find((f) => f.id === clipboard.fileId);
    if (!sourceItem) return false;

    if (sourceItem.parentId === targetFolderId && clipboard.operation === 'copy') return false;

    if (clipboard.operation === 'cut') {
      if (sourceItem.id === targetFolderId) return false;
      const targetDescendants = get().getAllDescendants(targetFolderId || '');
      if (targetDescendants.some((d) => d.id === sourceItem.id)) return false;

      set((state) => ({
        files: state.files.map((f) =>
          f.id === clipboard.fileId ? { ...f, parentId: targetFolderId } : f
        ),
        clipboard: null,
      }));
    } else {
      const copyChildren = (parentId: string, newParentId: string): FileNode[] => {
        const children = files.filter((f) => f.parentId === parentId);
        return children.flatMap((child) => {
          const newId = uuidv4();
          const newNode = { ...child, id: newId, parentId: newParentId, createdAt: Date.now() };
          return [newNode, ...copyChildren(child.id, newId)];
        });
      };

      const newId = uuidv4();
      const newNode: FileNode = { ...sourceItem, id: newId, parentId: targetFolderId, createdAt: Date.now() };
      const childCopies = copyChildren(sourceItem.id, newId);

      set((state) => ({
        files: [...state.files, newNode, ...childCopies],
      }));
    }
    return true;
  },

  renameItem: (id: string, newName: string) => {
    const item = get().files.find((f) => f.id === id);
    if (!item) return false;

    if (newName.includes('.')) {
      const parts = newName.split('.');
      const ext = parts.pop();
      const name = parts.join('.');
      if (item.type === 'file' && ext) {
        set((state) => ({
          files: state.files.map((f) =>
            f.id === id ? { ...f, name, extension: ext } : f
          ),
        }));
        return true;
      }
    }

    if (item.type === 'file') {
      set((state) => ({
        files: state.files.map((f) =>
          f.id === id ? { ...f, name: newName, extension: item.extension } : f
        ),
      }));
    } else {
      set((state) => ({
        files: state.files.map((f) =>
          f.id === id ? { ...f, name: newName } : f
        ),
      }));
    }
    return true;
  },

  navigateTo: (folderId: string | null) => {
    set({ currentFolderId: folderId, selectedItemId: null });
    if (folderId) {
      set((state) => {
        const newExpanded = new Set(state.expandedFolders);
        newExpanded.add(folderId);
        return { expandedFolders: newExpanded };
      });
    }
  },

  selectItem: (id: string | null) => {
    set({ selectedItemId: id });
  },

  setViewMode: (mode: 'grid' | 'list') => {
    set({ viewMode: mode });
  },

  toggleFolder: (folderId: string) => {
    set((state) => {
      const newExpanded = new Set(state.expandedFolders);
      if (newExpanded.has(folderId)) {
        newExpanded.delete(folderId);
      } else {
        newExpanded.add(folderId);
      }
      return { expandedFolders: newExpanded };
    });
  },

  getChildren: (parentId: string | null) => {
    return get().files.filter((f) => f.parentId === parentId);
  },

  getItem: (id: string) => {
    return get().files.find((f) => f.id === id);
  },

  getFullPath: (id: string) => {
    const files = get().files;
    const parts: string[] = [];
    let current = files.find((f) => f.id === id);
    while (current) {
      const fullName = current.type === 'file' && current.extension
        ? `${current.name}.${current.extension}`
        : current.name;
      parts.unshift(fullName);
      current = current.parentId ? files.find((f) => f.id === current!.parentId) : undefined;
    }
    return 'C:\\' + parts.join('\\');
  },

  getBreadcrumbs: () => {
    const { currentFolderId, files } = get();
    const crumbs: { id: string | null; name: string }[] = [{ id: null, name: 'Мой компьютер' }];
    if (currentFolderId) {
      const parts: { id: string; name: string }[] = [];
      let current = files.find((f) => f.id === currentFolderId);
      while (current) {
        parts.unshift({ id: current.id, name: current.name });
        current = current.parentId ? files.find((f) => f.id === current!.parentId) : undefined;
      }
      crumbs.push(...parts);
    }
    return crumbs;
  },

  canPaste: () => {
    return get().clipboard !== null;
  },

  getAllDescendants: (id: string) => {
    const { files } = get();
    const result: FileNode[] = [];
    const queue = [id];
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const children = files.filter((f) => f.parentId === currentId);
      result.push(...children);
      queue.push(...children.map((c) => c.id));
    }
    return result;
  },
}));
