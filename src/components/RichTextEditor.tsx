import { useEditor, EditorContent, NodeViewWrapper, ReactNodeViewProps, ReactNodeViewRenderer, Extension } from '@tiptap/react';
import { Mark, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { Placeholder } from '@tiptap/extension-placeholder';
import { TextAlign } from '@tiptap/extension-text-align';
import { Link } from '@tiptap/extension-link';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import { Highlight } from '@tiptap/extension-highlight';
import { FontFamily } from '@tiptap/extension-font-family';
import { FontSize } from 'tiptap-extension-font-size';
import LineHeight from 'tiptap-extension-line-height';
import Image from '@tiptap/extension-image';
import HorizontalRule from '@tiptap/extension-horizontal-rule';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { 
  Bold, 
  Italic, 
  Underline as UnderlineIcon, 
  List, 
  ListOrdered, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  ArrowLeftToLine,
  ArrowRightToLine,
  Palette,
  Highlighter,
  Type,
  Baseline as LineHeightIcon,
  ChevronDown,
  Type as FontSizeIcon,
  Eraser,
  Plus,
  Image as ImageIcon,
  Minus,
  Trash2,
  Maximize,
  Minimize,
  Indent as IndentIcon,
  MoveHorizontal,
  BoxSelect,
  Layout,
  MousePointer2,
  Settings2,
  Square,
  StretchVertical,
  Layers,
  WrapText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { FREE_FONTS } from '../constants';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface EditorProps {
  content: string;
  onChange: (html: string) => void;
  margins: { top: number; bottom: number; left: number; right: number };
  setMargins: (margins: { top: number; bottom: number; left: number; right: number }) => void;
}

const Popover = ({ isOpen, onClose, children, triggerRef, align = 'left' }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, triggerRef: React.RefObject<HTMLElement>, align?: 'left' | 'right' }) => {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left?: string | number, right?: string | number }>({});

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node) && triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose, triggerRef]);

  useEffect(() => {
    const updatePosition = () => {
      if (isOpen && popoverRef.current) {
        const rect = popoverRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        
        let newPosition: { left?: string | number, right?: string | number } = align === 'left' ? { left: 0 } : { right: 0 };

        // Check right overflow
        if (rect.right > viewportWidth - 10) {
          newPosition = { right: 0, left: 'auto' };
        } 
        // Check left overflow
        if (rect.left < 10) {
          newPosition = { left: 0, right: 'auto' };
        }
        
        setPosition(newPosition);
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    return () => window.removeEventListener('resize', updatePosition);
  }, [isOpen, align]);

  if (!isOpen) return null;

  return (
    <div 
      ref={popoverRef}
      className={cn(
        "absolute top-full mt-1 bg-white border border-zinc-200 shadow-xl rounded-lg p-3 z-[2000] min-w-[160px] animate-in fade-in zoom-in duration-200",
      )}
      style={position}
    >
      {children}
    </div>
  );
};

const MenuBar = ({ editor, margins, setMargins }: { editor: any, margins: any, setMargins: any }) => {
  if (!editor) return null;

  const [activePopover, setActivePopover] = useState<string | null>(null);
  const colorBtnRef = useRef<HTMLButtonElement>(null);
  const bgBtnRef = useRef<HTMLButtonElement>(null);
  const fontBtnRef = useRef<HTMLButtonElement>(null);
  const sizeBtnRef = useRef<HTMLButtonElement>(null);
  const lhBtnRef = useRef<HTMLButtonElement>(null);
  const indentBtnRef = useRef<HTMLButtonElement>(null);
  const insertBtnRef = useRef<HTMLButtonElement>(null);
  const marginBtnRef = useRef<HTMLButtonElement>(null);

  const [customSize, setCustomSize] = useState('');
  const [sizeHistory, setSizeHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('fontSizeHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const [customLH, setCustomLH] = useState('');
  const [lhHistory, setLhHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('lineHeightHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const [customIndent, setCustomIndent] = useState('');
  const [indentHistory, setIndentHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('indentHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const [colorHistory, setColorHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('colorHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const [bgHistory, setBgHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('bgHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const addToHistory = (value: string, type: 'size' | 'lh' | 'indent' | 'color' | 'bg') => {
    if (!value) return;
    let history: string[] = [];
    let key = '';
    let setter: any;

    if (type === 'size') {
      history = sizeHistory;
      key = 'fontSizeHistory';
      setter = setSizeHistory;
    } else if (type === 'lh') {
      history = lhHistory;
      key = 'lineHeightHistory';
      setter = setLhHistory;
    } else if (type === 'indent') {
      history = indentHistory;
      key = 'indentHistory';
      setter = setIndentHistory;
    } else if (type === 'color') {
      history = colorHistory;
      key = 'colorHistory';
      setter = setColorHistory;
    } else if (type === 'bg') {
      history = bgHistory;
      key = 'bgHistory';
      setter = setBgHistory;
    }

    if (!history.includes(value)) {
      const newHistory = [value, ...history].slice(0, 10);
      setter(newHistory);
      localStorage.setItem(key, JSON.stringify(newHistory));
    }
  };

  const colorPalette = [
    '#FFFFFF', '#F5F5F5', '#EEEEEE', '#E0E0E0', '#BDBDBD', '#9E9E9E', // Col 1
    '#757575', '#616161', '#424242', '#212121', '#111111', '#000000', // Col 2
    '#FFEBEE', '#FFCDD2', '#EF9A9A', '#E57373', '#F44336', '#B71C1C', // Col 3
    '#E3F2FD', '#BBDEFB', '#90CAF9', '#64B5F6', '#2196F3', '#0D47A1', // Col 4
    '#FFFDE7', '#FFF9C4', '#FFF59D', '#FFF176', '#FFEB3B', '#F57F17', // Col 5
    '#E8F5E9', '#C8E6C9', '#A5D6A7', '#81C784', '#4CAF50', '#1B5E20', // Col 6
  ];

  const fontSizes = ['12px', '14px', '16px', '18px', '20px', '24px', '32px', '48px'];
  const lineHeights = ['1', '1.2', '1.5', '2', '2.5', '3'];

  const togglePopover = (name: string) => {
    setActivePopover(activePopover === name ? null : name);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Basic validation
      if (!file.type.startsWith('image/')) {
        alert('请选择有效的图片文件');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (editor) {
          editor.chain().focus().setImage({ src: result }).run();
        }
      };
      reader.onerror = () => {
        alert('读取文件失败，请重试');
      };
      reader.readAsDataURL(file);
    }
    // Reset input value so the same file can be selected again
    event.target.value = '';
    setActivePopover(null);
  };

  const addImage = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex items-center gap-1 p-1.5 bg-white border-b border-zinc-200 sticky top-0 z-30 print:hidden overflow-x-auto no-scrollbar whitespace-nowrap">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileUpload}
      />
      {/* Insert Menu */}
      <div className="relative pr-1.5 border-r border-zinc-200">
        <button 
          ref={insertBtnRef}
          onClick={() => togglePopover('insert')}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>插入</span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </button>
        <Popover isOpen={activePopover === 'insert'} onClose={() => setActivePopover(null)} triggerRef={insertBtnRef}>
          <div className="grid gap-1">
            <button onClick={addImage} className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-md text-sm hover:bg-zinc-100 transition-colors text-zinc-600">
              <ImageIcon className="w-4 h-4" /> 插入图片
            </button>
            <button onClick={() => { editor.chain().focus().setHorizontalRule().run(); setActivePopover(null); }} className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-md text-sm hover:bg-zinc-100 transition-colors text-zinc-600">
              <Minus className="w-4 h-4" /> 插入分割线
            </button>
          </div>
        </Popover>
      </div>

      {/* Basic Formatting */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-zinc-200">
        <button onClick={() => editor.chain().focus().toggleBold().run()} className={`p-1.5 rounded-md transition-colors ${editor.isActive('bold') ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`} title="加粗"><Bold className="w-4 h-4" /></button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} className={`p-1.5 rounded-md transition-colors ${editor.isActive('italic') ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`} title="斜体"><Italic className="w-4 h-4" /></button>
        <button onClick={() => editor.chain().focus().toggleUnderline().run()} className={`p-1.5 rounded-md transition-colors ${editor.isActive('underline') ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`} title="下划线"><UnderlineIcon className="w-4 h-4" /></button>
      </div>

      {/* Font Family Dropdown */}
      <div className="relative px-1.5 border-r border-zinc-200">
        <button 
          ref={fontBtnRef}
          onClick={() => togglePopover('font')}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-zinc-100 text-zinc-600 text-xs font-medium transition-colors"
        >
          <Type className="w-4 h-4" />
          <span className="max-w-[60px] truncate">
            {FREE_FONTS.find(f => editor.isActive('textStyle', { fontFamily: f.value }))?.name || '字体'}
          </span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </button>
        <Popover isOpen={activePopover === 'font'} onClose={() => setActivePopover(null)} triggerRef={fontBtnRef}>
          <div className="grid gap-1">
            {FREE_FONTS.map(f => (
              <button
                key={f.value}
                onClick={() => { editor.chain().focus().setFontFamily(f.value).run(); setActivePopover(null); }}
                className={`text-left px-3 py-1.5 rounded-md text-sm hover:bg-zinc-100 transition-colors ${editor.isActive('textStyle', { fontFamily: f.value }) ? 'bg-zinc-50 font-semibold text-black' : 'text-zinc-600'}`}
                style={{ fontFamily: f.value }}
              >
                {f.name}
              </button>
            ))}
          </div>
        </Popover>
      </div>

      {/* Font Size Dropdown */}
      <div className="relative px-1.5 border-r border-zinc-200">
        <button 
          ref={sizeBtnRef}
          onClick={() => togglePopover('size')}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-zinc-100 text-zinc-600 text-xs font-medium transition-colors"
        >
          <FontSizeIcon className="w-4 h-4" />
          <span>{editor.getAttributes('textStyle').fontSize || '字号'}</span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </button>
        <Popover isOpen={activePopover === 'size'} onClose={() => setActivePopover(null)} triggerRef={sizeBtnRef}>
          <div className="flex flex-col gap-3 min-w-[160px]">
            <div className="flex gap-1">
              <input 
                type="text" 
                placeholder="自定义 (如 16px)" 
                className="flex-1 px-2 py-1 text-xs border border-zinc-200 rounded outline-none focus:border-zinc-900"
                value={customSize}
                onChange={(e) => setCustomSize(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const val = customSize.includes('px') ? customSize : `${customSize}px`;
                    editor.chain().focus().setFontSize(val).run();
                    addToHistory(val, 'size');
                    setActivePopover(null);
                  }
                }}
              />
              <button 
                onClick={() => {
                  const val = customSize.includes('px') ? customSize : `${customSize}px`;
                  editor.chain().focus().setFontSize(val).run();
                  addToHistory(val, 'size');
                  setActivePopover(null);
                }}
                className="px-2 py-1 bg-zinc-900 text-white text-[10px] rounded"
              >应用</button>
            </div>
            
            {sizeHistory.length > 0 && (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">历史记录</span>
                <div className="flex flex-wrap gap-1">
                  {sizeHistory.map(size => (
                    <button
                      key={size}
                      onClick={() => { editor.chain().focus().setFontSize(size).run(); setActivePopover(null); }}
                      className="px-2 py-1 bg-zinc-100 hover:bg-zinc-200 rounded text-[10px] text-zinc-600"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1">
              {fontSizes.map(size => (
                <button
                  key={size}
                  onClick={() => { editor.chain().focus().setFontSize(size).run(); setActivePopover(null); }}
                  className={`text-center px-2 py-1.5 rounded-md text-sm hover:bg-zinc-100 transition-colors ${editor.getAttributes('textStyle').fontSize === size ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </Popover>
      </div>

      {/* Alignment */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-zinc-200">
        <button onClick={() => editor.chain().focus().setTextAlign('left').run()} className={`p-1.5 rounded-md transition-colors ${editor.isActive({ textAlign: 'left' }) ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`} title="左对齐"><AlignLeft className="w-4 h-4" /></button>
        <button onClick={() => editor.chain().focus().setTextAlign('center').run()} className={`p-1.5 rounded-md transition-colors ${editor.isActive({ textAlign: 'center' }) ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`} title="居中对齐"><AlignCenter className="w-4 h-4" /></button>
        <button onClick={() => editor.chain().focus().setTextAlign('right').run()} className={`p-1.5 rounded-md transition-colors ${editor.isActive({ textAlign: 'right' }) ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`} title="右对齐"><AlignRight className="w-4 h-4" /></button>
      </div>

      {/* Inline Alignment */}
      <div className="flex items-center gap-0.5 px-1.5 border-r border-zinc-200">
        <button 
          onClick={() => editor.chain().focus().setInlineAlign('left').run()} 
          className={`p-1.5 rounded-md transition-colors ${editor.isActive('inlineAlign', { align: 'left' }) ? 'bg-emerald-600 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`}
          title="行内左对齐"
        >
          <ArrowLeftToLine className="w-4 h-4" />
        </button>
        <button 
          onClick={() => editor.chain().focus().setInlineAlign('right').run()} 
          className={`p-1.5 rounded-md transition-colors ${editor.isActive('inlineAlign', { align: 'right' }) ? 'bg-emerald-600 text-white' : 'hover:bg-zinc-100 text-zinc-600'}`}
          title="行内右对齐"
        >
          <ArrowRightToLine className="w-4 h-4" />
        </button>
        <button 
          onClick={() => editor.chain().focus().unsetInlineAlign().run()} 
          className="p-1.5 rounded-md hover:bg-zinc-100 text-zinc-600 transition-colors"
          title="取消行内对齐"
        >
          <Eraser className="w-4 h-4" />
        </button>
      </div>

      {/* First Line Indent */}
      <div className="relative px-1.5 border-r border-zinc-200">
        <button 
          ref={indentBtnRef}
          onClick={() => togglePopover('indent')}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-zinc-100 text-zinc-600 text-xs font-medium transition-colors"
          title="首行缩进"
        >
          <IndentIcon className="w-4 h-4" />
          <span className="max-w-[40px] truncate">
            {editor.getAttributes('paragraph').indent || '缩进'}
          </span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </button>
        <Popover isOpen={activePopover === 'indent'} onClose={() => setActivePopover(null)} triggerRef={indentBtnRef}>
          <div className="flex flex-col gap-3 min-w-[160px]">
            <div className="flex gap-1">
              <input 
                type="text" 
                placeholder="自定义 (如 2em)" 
                className="flex-1 px-2 py-1 text-xs border border-zinc-200 rounded outline-none focus:border-zinc-900"
                value={customIndent}
                onChange={(e) => setCustomIndent(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const val = customIndent.match(/[a-z%]+$/) ? customIndent : `${customIndent}em`;
                    editor.chain().focus().updateAttributes('paragraph', { indent: val }).run();
                    addToHistory(val, 'indent');
                    setActivePopover(null);
                  }
                }}
              />
              <button 
                onClick={() => {
                  const val = customIndent.match(/[a-z%]+$/) ? customIndent : `${customIndent}em`;
                  editor.chain().focus().updateAttributes('paragraph', { indent: val }).run();
                  addToHistory(val, 'indent');
                  setActivePopover(null);
                }}
                className="px-2 py-1 bg-zinc-900 text-white text-[10px] rounded"
              >应用</button>
            </div>

            {indentHistory.length > 0 && (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">历史记录</span>
                <div className="flex flex-wrap gap-1">
                  {indentHistory.map(indent => (
                    <button
                      key={indent}
                      onClick={() => { editor.chain().focus().updateAttributes('paragraph', { indent }).run(); setActivePopover(null); }}
                      className="px-2 py-1 bg-zinc-100 hover:bg-zinc-200 rounded text-[10px] text-zinc-600"
                    >
                      {indent}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-1">
              <button
                onClick={() => { editor.chain().focus().updateAttributes('paragraph', { indent: null }).run(); setActivePopover(null); }}
                className="text-left px-3 py-1.5 rounded-md text-sm hover:bg-zinc-100 transition-colors text-zinc-600"
              >
                取消缩进
              </button>
              <button
                onClick={() => { editor.chain().focus().updateAttributes('paragraph', { indent: '2em' }).run(); setActivePopover(null); }}
                className="text-left px-3 py-1.5 rounded-md text-sm hover:bg-zinc-100 transition-colors text-zinc-600"
              >
                标准 2em
              </button>
            </div>
          </div>
        </Popover>
      </div>

      {/* Line Height Dropdown */}
      <div className="relative px-1.5 border-r border-zinc-200">
        <button 
          ref={lhBtnRef}
          onClick={() => togglePopover('lh')}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-zinc-100 text-zinc-600 text-xs font-medium transition-colors"
        >
          <LineHeightIcon className="w-4 h-4" />
          <span>行距</span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </button>
        <Popover isOpen={activePopover === 'lh'} onClose={() => setActivePopover(null)} triggerRef={lhBtnRef} align="right">
          <div className="flex flex-col gap-3 min-w-[160px]">
            <div className="flex gap-1">
              <input 
                type="text" 
                placeholder="自定义 (如 1.5)" 
                className="flex-1 px-2 py-1 text-xs border border-zinc-200 rounded outline-none focus:border-zinc-900"
                value={customLH}
                onChange={(e) => setCustomLH(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    editor.chain().focus().setLineHeight(customLH).run();
                    addToHistory(customLH, 'lh');
                    setActivePopover(null);
                  }
                }}
              />
              <button 
                onClick={() => {
                  editor.chain().focus().setLineHeight(customLH).run();
                  addToHistory(customLH, 'lh');
                  setActivePopover(null);
                }}
                className="px-2 py-1 bg-zinc-900 text-white text-[10px] rounded"
              >应用</button>
            </div>

            {lhHistory.length > 0 && (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-zinc-400 uppercase font-bold">历史记录</span>
                <div className="flex flex-wrap gap-1">
                  {lhHistory.map(lh => (
                    <button
                      key={lh}
                      onClick={() => { editor.chain().focus().setLineHeight(lh).run(); setActivePopover(null); }}
                      className="px-2 py-1 bg-zinc-100 hover:bg-zinc-200 rounded text-[10px] text-zinc-600"
                    >
                      {lh}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1">
              {lineHeights.map(lh => (
                <button
                  key={lh}
                  onClick={() => { editor.chain().focus().setLineHeight(lh).run(); setActivePopover(null); }}
                  className="text-center px-2 py-1.5 rounded-md text-sm hover:bg-zinc-100 transition-colors text-zinc-600"
                >
                  {lh}
                </button>
              ))}
            </div>
          </div>
        </Popover>
      </div>

      {/* Page Settings */}
      <div className="relative px-1.5 border-r border-zinc-200">
        <button 
          ref={marginBtnRef}
          onClick={() => togglePopover('margin')}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-zinc-100 text-zinc-600 text-xs font-medium transition-colors"
          title="页面设置"
        >
          <Settings2 className="w-4 h-4" />
          <span>页边距</span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </button>
        <Popover isOpen={activePopover === 'margin'} onClose={() => setActivePopover(null)} triggerRef={marginBtnRef} align="right">
          <div className="grid grid-cols-2 gap-3 min-w-[200px]">
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 uppercase">上 (cm)</label>
              <input 
                type="number" 
                step="0.1"
                value={margins.top}
                onChange={(e) => setMargins({ ...margins, top: parseFloat(e.target.value) || 0 })}
                className="w-full text-xs p-1.5 border border-zinc-200 rounded focus:outline-none focus:border-black"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 uppercase">下 (cm)</label>
              <input 
                type="number" 
                step="0.1"
                value={margins.bottom}
                onChange={(e) => setMargins({ ...margins, bottom: parseFloat(e.target.value) || 0 })}
                className="w-full text-xs p-1.5 border border-zinc-200 rounded focus:outline-none focus:border-black"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 uppercase">左 (cm)</label>
              <input 
                type="number" 
                step="0.1"
                value={margins.left}
                onChange={(e) => setMargins({ ...margins, left: parseFloat(e.target.value) || 0 })}
                className="w-full text-xs p-1.5 border border-zinc-200 rounded focus:outline-none focus:border-black"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-500 uppercase">右 (cm)</label>
              <input 
                type="number" 
                step="0.1"
                value={margins.right}
                onChange={(e) => setMargins({ ...margins, right: parseFloat(e.target.value) || 0 })}
                className="w-full text-xs p-1.5 border border-zinc-200 rounded focus:outline-none focus:border-black"
              />
            </div>
          </div>
        </Popover>
      </div>

      {/* Colors */}
      <div className="flex items-center gap-0.5 px-1.5">
        <div className="relative">
          <button 
            ref={colorBtnRef}
            onClick={() => togglePopover('color')}
            className="p-1.5 rounded-md hover:bg-zinc-100 text-zinc-600 transition-colors flex items-center gap-1"
            title="文字颜色"
          >
            <Palette className="w-4 h-4" />
            <div className="w-3 h-1 rounded-full bg-current" style={{ backgroundColor: editor.getAttributes('textStyle').color || 'black' }} />
          </button>
          <Popover isOpen={activePopover === 'color'} onClose={() => setActivePopover(null)} triggerRef={colorBtnRef} align="right">
            <div className="flex flex-col gap-3">
              {colorHistory.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold">最近使用</span>
                  <div className="flex flex-wrap gap-1">
                    {colorHistory.map(c => (
                      <button 
                        key={c} 
                        onClick={() => { editor.chain().focus().setColor(c).run(); setActivePopover(null); }}
                        className="w-5 h-5 rounded border border-zinc-200 hover:scale-110 transition-transform"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-rows-6 grid-flow-col gap-1">
                {colorPalette.map(c => (
                  <button 
                    key={c} 
                    onClick={() => { 
                      editor.chain().focus().setColor(c).run(); 
                      addToHistory(c, 'color');
                      setActivePopover(null); 
                    }}
                    className="w-5 h-5 rounded border border-zinc-200 hover:scale-110 transition-transform"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </Popover>
        </div>

        <div className="relative">
          <button 
            ref={bgBtnRef}
            onClick={() => togglePopover('bg')}
            className="p-1.5 rounded-md hover:bg-zinc-100 text-zinc-600 transition-colors flex items-center gap-1"
            title="背景高亮"
          >
            <Highlighter className="w-4 h-4" />
            <div className="w-3 h-1 rounded-full border border-zinc-200" style={{ backgroundColor: editor.getAttributes('highlight').color || 'transparent' }} />
          </button>
          <Popover isOpen={activePopover === 'bg'} onClose={() => setActivePopover(null)} triggerRef={bgBtnRef} align="right">
            <div className="flex flex-col gap-3">
              {bgHistory.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold">最近使用</span>
                  <div className="flex flex-wrap gap-1">
                    {bgHistory.map(c => (
                      <button 
                        key={c} 
                        onClick={() => { editor.chain().focus().toggleHighlight({ color: c }).run(); setActivePopover(null); }}
                        className="w-5 h-5 rounded border border-zinc-200 hover:scale-110 transition-transform"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-rows-6 grid-flow-col gap-1">
                {colorPalette.map(c => (
                  <button 
                    key={c} 
                    onClick={() => { 
                      editor.chain().focus().toggleHighlight({ color: c }).run(); 
                      addToHistory(c, 'bg');
                      setActivePopover(null); 
                    }}
                    className="w-5 h-5 rounded border border-zinc-200 hover:scale-110 transition-transform"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </Popover>
        </div>
      </div>
    </div>
  );
};

// Custom Resizable Image Component
const ImageNodeView = (props: ReactNodeViewProps) => {
  const { node, updateAttributes, selected, editor, getPos } = props;
  const { src, width, height, wrap, align, top, left } = node.attrs;
  const [resizing, setResizing] = useState(false);
  const [dragging, setDragging] = useState(false);
  
  // Local state for smooth updates
  const [localWidth, setLocalWidth] = useState(width);
  const [localHeight, setLocalHeight] = useState(height);
  const [localTop, setLocalTop] = useState(top);
  const [localLeft, setLocalLeft] = useState(left);

  const imgRef = useRef<HTMLImageElement>(null);
  const startPos = useRef({ x: 0, y: 0, w: 0, h: 0, t: 0, l: 0 });

  // Sync local state with node attributes when not dragging/resizing
  useEffect(() => {
    if (!resizing && !dragging) {
      setLocalWidth(width);
      setLocalHeight(height);
      setLocalTop(top);
      setLocalLeft(left);
    }
  }, [width, height, top, left, resizing, dragging]);

  const onResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Ensure the node is selected
    if (!selected) {
      editor.commands.setNodeSelection(getPos());
    }

    setResizing(true);
    
    const currentW = imgRef.current?.width || 0;
    const currentH = imgRef.current?.height || 0;

    startPos.current = {
      x: e.clientX,
      y: e.clientY,
      w: currentW,
      h: currentH,
      t: localTop,
      l: localLeft
    };

    let lastWidth = currentW;
    let lastHeight = currentH;
    let rafId: number | null = null;

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      
      rafId = requestAnimationFrame(() => {
        const dx = moveEvent.clientX - startPos.current.x;
        const newWidth = Math.max(50, startPos.current.w + dx);
        // Maintain aspect ratio
        const ratio = startPos.current.h / startPos.current.w;
        const newHeight = newWidth * ratio;
        
        lastWidth = newWidth;
        lastHeight = newHeight;
        
        setLocalWidth(`${newWidth}px`);
        setLocalHeight(`${newHeight}px`);
      });
    };

    const onMouseUp = () => {
      if (rafId) cancelAnimationFrame(rafId);
      setResizing(false);
      updateAttributes({ width: `${lastWidth}px`, height: `${lastHeight}px` });
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const onDragStart = (e: React.MouseEvent) => {
    if (wrap !== 'free') return;
    e.preventDefault();
    e.stopPropagation();
    
    // Ensure the node is selected so the toolbar appears
    if (!selected) {
      editor.commands.setNodeSelection(getPos());
    }

    setDragging(true);
    startPos.current = {
      x: e.clientX,
      y: e.clientY,
      w: 0, h: 0,
      t: localTop || 0,
      l: localLeft || 0
    };

    let lastTop = localTop;
    let lastLeft = localLeft;
    let rafId: number | null = null;

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      
      rafId = requestAnimationFrame(() => {
        const dx = moveEvent.clientX - startPos.current.x;
        const dy = moveEvent.clientY - startPos.current.y;
        
        lastTop = startPos.current.t + dy;
        lastLeft = startPos.current.l + dx;
        
        setLocalTop(lastTop);
        setLocalLeft(lastLeft);
      });
    };

    const onMouseUp = () => {
      if (rafId) cancelAnimationFrame(rafId);
      setDragging(false);
      updateAttributes({
        left: lastLeft,
        top: lastTop
      });
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const getStyle = () => {
    const isFloating = wrap === 'left' || wrap === 'right';
    const isAbsolute = wrap === 'free' || wrap === 'behind' || wrap === 'front';
    const style: React.CSSProperties = {
      width: localWidth || 'auto',
      height: localHeight || 'auto',
      position: isAbsolute ? 'absolute' : 'relative',
      top: isAbsolute ? `${localTop}px` : 'auto',
      left: isAbsolute ? `${localLeft}px` : 'auto',
      float: isFloating ? wrap : 'none',
      display: isFloating ? 'inline-block' : (wrap === 'inline' ? (align === 'center' ? 'block' : 'inline-block') : (wrap === 'block' ? 'block' : 'inline-block')),
      margin: wrap === 'left' ? '0.5rem 1.5rem 0.5rem 0' : wrap === 'right' ? '0.5rem 0 0.5rem 1.5rem' : (wrap === 'block' || (wrap === 'inline' && align === 'center') ? '1rem auto' : '0'),
      zIndex: wrap === 'behind' ? -1 : (isAbsolute ? 100 : 1),
      cursor: isAbsolute ? 'move' : 'default',
      transition: resizing || dragging ? 'none' : 'all 0.2s',
      userSelect: resizing || dragging ? 'none' : 'auto',
      shapeOutside: isFloating ? 'border-box' : 'none',
      verticalAlign: 'baseline',
      clear: wrap === 'block' ? 'both' : 'none',
      maxWidth: '100%'
    };
    return style;
  };

  return (
    <NodeViewWrapper 
      className={cn(
        "image-node-view",
        selected && "is-selected",
        (wrap === 'left' || wrap === 'right') && "inline-block"
      )} 
      style={getStyle()}
    >
      <div 
        className="relative group" 
        onMouseDown={onDragStart} 
        data-drag-handle
      >
        <img 
          ref={imgRef}
          src={src} 
          alt="" 
          draggable={false}
          className={cn(
            "max-w-full rounded-lg transition-all duration-300",
            selected ? 'ring-2 ring-black shadow-xl' : 'shadow-md'
          )}
          style={{ 
            width: '100%', 
            height: '100%',
            userSelect: 'none',
            pointerEvents: 'none'
          }}
        />
        
        {selected && (
          <>
            {/* Resize Handle */}
            <div 
              className="absolute bottom-0 right-0 w-6 h-6 bg-black border-2 border-white rounded-full cursor-nwse-resize z-50 -mb-3 -mr-3 shadow-md hover:scale-110 active:scale-95 transition-transform flex items-center justify-center"
              onMouseDown={onResizeStart}
            >
              <div className="w-1 h-1 bg-white rounded-full opacity-50" />
            </div>

            {/* Drag Indicator for Absolute Modes */}
            {(wrap === 'free' || wrap === 'behind' || wrap === 'front') && (
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                {wrap === 'behind' ? '衬于文字下方' : wrap === 'front' ? '浮于文字上方' : '自由移动模式'}
              </div>
            )}
          </>
        )}
      </div>
    </NodeViewWrapper>
  );
};

const CustomImage = Image.extend({
  inline: true,
  group: 'inline',
  draggable: true,
  addAttributes() {
    return {
      ...this.parent?.(),
      width: { 
        default: null,
        parseHTML: element => element.style.width || null,
        renderHTML: attributes => {
          if (!attributes.width) return {};
          return { style: `width: ${attributes.width}` };
        }
      },
      height: { 
        default: null,
        parseHTML: element => element.style.height || null,
        renderHTML: attributes => {
          if (!attributes.height) return {};
          return { style: `height: ${attributes.height}` };
        }
      },
      wrap: { 
        default: 'inline',
        parseHTML: element => element.getAttribute('data-wrap') || 'inline',
        renderHTML: attributes => ({ 'data-wrap': attributes.wrap })
      },
      align: {
        default: 'left',
        parseHTML: element => element.getAttribute('data-align') || 'left',
        renderHTML: attributes => ({ 'data-align': attributes.align })
      },
      top: { 
        default: 0,
        parseHTML: element => parseInt(element.getAttribute('data-top') || '0'),
        renderHTML: attributes => ({ 'data-top': attributes.top })
      },
      left: { 
        default: 0,
        parseHTML: element => parseInt(element.getAttribute('data-left') || '0'),
        renderHTML: attributes => ({ 'data-left': attributes.left })
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageNodeView);
  },
});

// Custom Horizontal Rule Extension to support attributes
const CustomHorizontalRule = HorizontalRule.extend({
  name: 'horizontalRule',
  selectable: true,
  draggable: true,
  addAttributes() {
    return {
      width: {
        default: '100%',
        parseHTML: element => element.style.width || '100%',
      },
      height: {
        default: '2px',
        parseHTML: element => element.style.borderTopWidth || '2px',
      },
      color: {
        default: '#e5e7eb',
        parseHTML: element => element.style.borderColor || '#e5e7eb',
      },
      lineHeight: {
        default: '2rem',
        parseHTML: element => element.style.marginTop || '2rem',
      },
      textAlign: {
        default: 'center',
        parseHTML: element => {
          const ml = element.style.marginLeft;
          const mr = element.style.marginRight;
          if (ml === '0px' || ml === '0') return 'left';
          if (mr === '0px' || mr === '0') return 'right';
          return 'center';
        },
      }
    }
  },
  renderHTML({ HTMLAttributes }) {
    const { width, height, color, lineHeight, textAlign, ...rest } = HTMLAttributes;
    const lh = lineHeight || '2rem';
    
    let ml = 'auto';
    let mr = 'auto';
    if (textAlign === 'left') {
      ml = '0';
      mr = 'auto';
    } else if (textAlign === 'right') {
      ml = 'auto';
      mr = '0';
    }

    return ['hr', {
      ...rest,
      style: `display: block; width: ${width}; height: 0; border: none; border-top: ${height} solid ${color}; margin-top: ${lh}; margin-bottom: ${lh}; margin-left: ${ml}; margin-right: ${mr}; padding: 0;`,
    }];
  }
});

// Custom Indent Extension
const Indent = Extension.create({
  name: 'indent',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading'],
        attributes: {
          indent: {
            default: null,
            parseHTML: element => element.style.textIndent,
            renderHTML: attributes => {
              if (!attributes.indent) {
                return {}
              }
              return { style: `text-indent: ${attributes.indent}` }
            },
          },
        },
      },
    ]
  },
});

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    inlineAlign: {
      setInlineAlign: (align: 'left' | 'right') => ReturnType;
      unsetInlineAlign: () => ReturnType;
    };
  }
}

const InlineAlign = Mark.create({
  name: 'inlineAlign',

  addAttributes() {
    return {
      align: {
        default: 'left',
        parseHTML: element => element.style.float || 'left',
        renderHTML: attributes => {
          return {
            style: `float: ${attributes.align}; display: inline-block;`,
          };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[style*="float"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setInlineAlign: (align: 'left' | 'right') => ({ commands }) => {
        return commands.setMark(this.name, { align });
      },
      unsetInlineAlign: () => ({ commands }) => {
        return commands.unsetMark(this.name);
      },
    };
  },
});

const VernierCaliper = ({ cursorX }: { cursorX: number | null }) => {
  const [ticks, setTicks] = useState<number[]>([]);

  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 10;

    const generateTicks = () => {
      const editorEl = document.querySelector('.tiptap.prose') as HTMLElement;
      if (!editorEl) {
        if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(generateTicks, 100);
        }
        setTicks([]);
        return;
      }
      
      const rect = editorEl.getBoundingClientRect();
      const style = window.getComputedStyle(editorEl);
      const paddingLeft = parseFloat(style.paddingLeft) || 0;
      const paddingRight = parseFloat(style.paddingRight) || 0;
      
      const start = Math.floor(rect.left + paddingLeft);
      const end = Math.ceil(rect.right - paddingRight);
      
      if (start >= end) {
        if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(generateTicks, 100);
        }
        return;
      }

      const newTicks = [];
      // Ticks every 4px for a denser look
      for (let i = start; i <= end; i += 4) {
        newTicks.push(i);
      }
      setTicks(newTicks);
    };

    generateTicks();
    const observer = new ResizeObserver(generateTicks);
    const editorEl = document.querySelector('.tiptap.prose');
    if (editorEl) observer.observe(editorEl);
    
    // Also observe the parent container to ensure we catch layout changes
    const containerEl = document.querySelector('.flex-1.overflow-y-auto');
    if (containerEl) observer.observe(containerEl);

    window.addEventListener('resize', generateTicks);
    
    return () => {
      window.removeEventListener('resize', generateTicks);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="absolute inset-0 flex items-end overflow-hidden pointer-events-none select-none">
      <div className="flex items-end h-full w-full relative">
        {ticks.map((tick) => {
          const distance = cursorX !== null ? Math.abs(tick - cursorX) : 1000;
          const influenceRange = 120;
          const isNear = cursorX !== null && distance < influenceRange;
          
          // Fisheye effect: more subtle scale and opacity
          const factor = isNear ? Math.pow(1 - distance / influenceRange, 2) : 0;
          const scale = 1 + factor * 0.8;
          const opacity = 0.15 + factor * 0.6;
          const height = tick % 40 === 0 ? 8 : (tick % 20 === 0 ? 6 : 4.5);
          
          return (
            <motion.div
              key={tick}
              className="w-[1px] absolute bottom-0"
              style={{ left: tick }}
              animate={{ 
                height: height * scale,
                opacity: opacity,
                backgroundColor: isNear ? '#18181b' : '#71717a'
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30, mass: 0.5 }}
            />
          );
        })}
      </div>
      
      <AnimatePresence>
        {cursorX !== null && (
          <motion.div 
            className="absolute bottom-0 flex flex-col items-center"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1, x: cursorX }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30, mass: 0.8 }}
          >
            {/* Diamond Cursor */}
            <div className="w-2 h-2 bg-zinc-800 rotate-45 mb-[-4px] shadow-sm" />
            <div className="w-[1px] h-4 bg-zinc-800/10" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const RichTextEditor: React.FC<EditorProps> = ({ content, onChange, margins, setMargins }) => {
  const [imageToolbarPos, setImageToolbarPos] = useState<{ top: number; left: number } | null>(null);
  const [hrToolbarPos, setHrToolbarPos] = useState<{ top: number; left: number } | null>(null);
  const [showImageWrapMenu, setShowImageWrapMenu] = useState(false);
  const [cursorX, setCursorX] = useState<number | null>(null);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        horizontalRule: false,
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      FontFamily,
      FontSize,
      LineHeight.configure({
        types: ['heading', 'paragraph'],
        defaultLineHeight: '1.2',
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Indent,
      InlineAlign,
      Link.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder: '在这里开始书写你的杰作...',
      }),
      CustomImage.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg cursor-pointer transition-all hover:ring-2 hover:ring-black',
        },
      }),
      CustomHorizontalRule.configure({
        HTMLAttributes: {
          class: 'cursor-pointer transition-all hover:opacity-70',
        },
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
      
      // Update toolbar positions to follow moving elements
      const { view } = editor;
      const { state } = view;
      const { selection: currentSelection } = state;

      if (editor.isActive('image')) {
        const node = view.nodeDOM(currentSelection.from) as HTMLElement;
        if (node) {
          const rect = node.getBoundingClientRect();
          // Position toolbar near the mouse click or top of image
          setImageToolbarPos({
            top: Math.max(130, Math.min(rect.top - 60, lastMousePos.current.y - 100)),
            left: rect.left + rect.width / 2,
          });
          setHrToolbarPos(null);
        }
      } else if (editor.isActive('horizontalRule')) {
        const node = view.nodeDOM(currentSelection.from) as HTMLElement;
        if (node && node.nodeName === 'HR') {
          const rect = node.getBoundingClientRect();
          setHrToolbarPos({
            top: Math.max(100, Math.min(rect.top - 60, lastMousePos.current.y - 100)),
            left: rect.left + rect.width / 2,
          });
          setImageToolbarPos(null);
        }
      }
    },
    onSelectionUpdate: ({ editor }) => {
      const { view } = editor;
      const { state } = view;
      const { selection } = state;

      if (editor.isActive('image')) {
        const node = view.nodeDOM(selection.from) as HTMLElement;
        if (node) {
          const rect = node.getBoundingClientRect();
          const editorEl = document.querySelector('.tiptap.prose');
          const editorRect = editorEl?.getBoundingClientRect();
          
          // Toolbar dimensions (approximate)
          const tw = 320; 
          const th = 48;
          const gap = 12;

          // Potential positions
          const positions = [
            { name: 'top', t: rect.top - th - gap, l: rect.left + rect.width / 2 },
            { name: 'bottom', t: rect.bottom + gap, l: rect.left + rect.width / 2 },
            { name: 'right', t: rect.top + rect.height / 2 - th / 2, l: rect.right + gap + tw / 2 },
            { name: 'left', t: rect.top + rect.height / 2 - th / 2, l: rect.left - gap - tw / 2 },
          ];

          const menuBarHeight = 180;
          const viewportHeight = window.innerHeight;
          const viewportWidth = window.innerWidth;

          // Find first valid position
          let bestPos = positions[0];
          let found = false;

          for (const pos of positions) {
            const isTopBottom = pos.name === 'top' || pos.name === 'bottom';
            const horizontalCheck = isTopBottom 
              ? (pos.l - tw/2 > 10 && pos.l + tw/2 < viewportWidth - 10)
              : (pos.l - tw/2 > (editorRect?.left || 0) && pos.l + tw/2 < (editorRect?.right || viewportWidth));
            
            const verticalCheck = pos.t > menuBarHeight && pos.t + th < viewportHeight - 10;

            if (horizontalCheck && verticalCheck) {
              bestPos = pos;
              found = true;
              break;
            }
          }

          // If none found, fallback to top but clamp
          let finalTop = bestPos.t;
          let finalLeft = bestPos.l;

          if (!found) {
            finalTop = Math.max(menuBarHeight + 10, Math.min(rect.top - th - gap, viewportHeight - th - 10));
            finalLeft = rect.left + rect.width / 2;
          }

          // Final clamping to viewport
          if (editorRect) {
            const minLeft = editorRect.left + tw / 2 + 10;
            const maxLeft = editorRect.right - tw / 2 - 10;
            finalLeft = Math.max(minLeft, Math.min(finalLeft, maxLeft));
          }

          setImageToolbarPos({ top: finalTop, left: finalLeft });
          setHrToolbarPos(null);
        }
      } else if (editor.isActive('horizontalRule')) {
        const node = view.nodeDOM(selection.from) as HTMLElement;
        if (node && node.nodeName === 'HR') {
          const rect = node.getBoundingClientRect();
          const menuBarHeight = 180;
          const gap = 15;
          const th = 50;

          let top = rect.top - th - gap;
          if (top < menuBarHeight) {
            top = rect.bottom + gap;
          }

          setHrToolbarPos({
            top,
            left: rect.left + rect.width / 2,
          });
          setImageToolbarPos(null);
        } else {
          setHrToolbarPos(null);
        }
      } else {
        setImageToolbarPos(null);
        setHrToolbarPos(null);
        setShowImageWrapMenu(false);
      }
    },
    editorProps: {
      handleKeyDown: (view, event) => {
        return false;
      },
      attributes: {
        class: 'prose prose-slate max-w-none focus:outline-none min-h-[1056px] bg-white shadow-2xl mx-auto w-[21cm] border border-zinc-100 transition-all duration-300 font-mono',
        style: `padding: ${margins.top}cm ${margins.right}cm ${margins.bottom}cm ${margins.left}cm; font-family: 'JetBrains Mono', monospace;`,
      },
      handlePaste: (view, event) => {
        const items = Array.from(event.clipboardData?.items || []);
        const imageItem = items.find(item => item.type.startsWith('image/'));
        const hasText = event.clipboardData?.getData('text/plain');

        // If there's text, let the default handler deal with it to ensure selection replacement works
        if (hasText) return false;

        if (imageItem) {
          const file = imageItem.getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
              const result = e.target?.result as string;
              view.dispatch(view.state.tr.replaceSelectionWith(view.state.schema.nodes.image.create({ src: result })));
            };
            reader.readAsDataURL(file);
            return true;
          }
        }
        return false;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files || []);
        const imageFile = files.find(file => file.type.startsWith('image/'));

        if (imageFile) {
          event.preventDefault();
          const reader = new FileReader();
          reader.onload = (e) => {
            const result = e.target?.result as string;
            const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });
            if (coordinates) {
              view.dispatch(view.state.tr.insert(coordinates.pos, view.state.schema.nodes.image.create({ src: result })));
            }
          };
          reader.readAsDataURL(imageFile);
          return true;
        }
        return false;
      },
      handleDOMEvents: {
        mousedown: (view, event) => {
          lastMousePos.current = { x: event.clientX, y: event.clientY };
          const target = event.target as HTMLElement;
          if (target.nodeName === 'HR') {
            const pos = view.posAtDOM(target, 0);
            if (pos >= 0) {
              // Use editor command for cleaner selection
              editor.commands.setNodeSelection(pos);
              return true;
            }
          }
          return false;
        }
      }
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  useEffect(() => {
    if (!editor) return;

    const updateCursor = () => {
      const { selection } = editor.state;
      const { from } = selection;
      try {
        const coords = editor.view.coordsAtPos(from);
        if (coords) {
          setCursorX(coords.left);
        }
      } catch (e) {
        // Selection might be out of view or editor not ready
      }
    };

    editor.on('selectionUpdate', updateCursor);
    editor.on('transaction', updateCursor);
    editor.on('focus', updateCursor);
    editor.on('blur', () => setCursorX(null));
    
    return () => {
      editor.off('selectionUpdate', updateCursor);
      editor.off('transaction', updateCursor);
      editor.off('focus', updateCursor);
      editor.off('blur', () => setCursorX(null));
    };
  }, [editor]);

  const [customHRLineHeight, setCustomHRLineHeight] = useState('');
  const hrColors = ['#000000', '#4B5563', '#9CA3AF', '#EF4444', '#3B82F6', '#10B981'];
  const hrWidths = ['25%', '50%', '75%', '100%'];
  const hrHeights = ['1px', '2px', '4px', '8px'];
  const hrLineHeights = ['0.5rem', '1rem', '2rem', '3rem', '4rem'];

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#F5F5F7]">
      <MenuBar editor={editor} margins={margins} setMargins={setMargins} />
      
      <div className="h-6 relative w-full bg-transparent border-b border-zinc-100/30">
        <VernierCaliper cursorX={cursorX} />
      </div>

      <div className="flex-1 overflow-y-auto p-8 flex justify-center bg-zinc-100/50 relative">
        {/* Image Toolbar */}
        {imageToolbarPos && editor && (
          <div 
            className="fixed z-[1000] flex flex-col gap-2 p-2 bg-zinc-900 rounded-lg shadow-xl border border-zinc-800 animate-in fade-in zoom-in duration-200 -translate-x-1/2"
            style={{ 
              top: imageToolbarPos.top, 
              left: imageToolbarPos.left
            }}
          >
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-1 pr-2 border-r border-zinc-700">
                <div className="relative">
                  <button 
                    onClick={() => setShowImageWrapMenu(!showImageWrapMenu)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded transition-colors ${showImageWrapMenu ? 'bg-white text-black' : 'text-zinc-400 hover:bg-zinc-800'}`}
                    title="环绕方式"
                  >
                    <WrapText className="w-3.5 h-3.5" />
                    <span className="text-[10px]">环绕</span>
                    <ChevronDown className="w-3 h-3 opacity-50" />
                  </button>
                  
                  {showImageWrapMenu && (
                    <div 
                      className={cn(
                        "absolute mb-2 bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl p-1 min-w-[140px] flex flex-col gap-0.5 animate-in fade-in zoom-in duration-200",
                        imageToolbarPos.top < 250 ? "top-full mt-2" : "bottom-full mb-2",
                        imageToolbarPos.left > window.innerWidth - 150 ? "right-0" : "left-0"
                      )}
                    >
                      <button 
                        onClick={() => { editor.chain().focus().updateAttributes('image', { wrap: 'inline', align: 'left' }).run(); setShowImageWrapMenu(false); }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-[11px] transition-colors ${editor.getAttributes('image').wrap === 'inline' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
                      >
                        <Layout className="w-3.5 h-3.5" /> 嵌入行内
                      </button>
                      <button 
                        onClick={() => { editor.chain().focus().updateAttributes('image', { wrap: 'left', align: 'left' }).run(); setShowImageWrapMenu(false); }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-[11px] transition-colors ${editor.getAttributes('image').wrap === 'left' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
                      >
                        <AlignLeft className="w-3.5 h-3.5" /> 四周型 (左)
                      </button>
                      <button 
                        onClick={() => { editor.chain().focus().updateAttributes('image', { wrap: 'right', align: 'left' }).run(); setShowImageWrapMenu(false); }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-[11px] transition-colors ${editor.getAttributes('image').wrap === 'right' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
                      >
                        <AlignRight className="w-3.5 h-3.5" /> 四周型 (右)
                      </button>
                      <button 
                        onClick={() => { editor.chain().focus().updateAttributes('image', { wrap: 'block', align: 'center' }).run(); setShowImageWrapMenu(false); }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-[11px] transition-colors ${editor.getAttributes('image').wrap === 'block' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
                      >
                        <StretchVertical className="w-3.5 h-3.5" /> 上下型
                      </button>
                      <button 
                        onClick={() => { editor.chain().focus().updateAttributes('image', { wrap: 'behind', align: 'left' }).run(); setShowImageWrapMenu(false); }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-[11px] transition-colors ${editor.getAttributes('image').wrap === 'behind' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
                      >
                        <Layers className="w-3.5 h-3.5" /> 衬于文字下方
                      </button>
                      <button 
                        onClick={() => { editor.chain().focus().updateAttributes('image', { wrap: 'front', align: 'left' }).run(); setShowImageWrapMenu(false); }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-[11px] transition-colors ${editor.getAttributes('image').wrap === 'front' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
                      >
                        <MousePointer2 className="w-3.5 h-3.5" /> 浮于文字上方
                      </button>

                      <div className="h-px bg-zinc-800 my-1 mx-2" />

                      <button 
                        onClick={() => {
                          const { wrap, width } = editor.getAttributes('image');
                          if (wrap === 'free' || wrap === 'behind' || wrap === 'front') {
                            const editorEl = document.querySelector('.tiptap.prose');
                            if (editorEl) {
                              const editorWidth = editorEl.clientWidth;
                              const imgWidth = parseInt(width) || 300;
                              const newLeft = (editorWidth - imgWidth) / 2;
                              editor.chain().focus().updateAttributes('image', { left: newLeft }).run();
                            }
                          } else {
                            editor.chain().focus().updateAttributes('image', { align: 'center', wrap: 'inline' }).run();
                          }
                          setShowImageWrapMenu(false);
                        }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-[11px] transition-colors ${editor.getAttributes('image').align === 'center' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-800'}`}
                      >
                        <AlignCenter className="w-3.5 h-3.5" /> 居中对齐
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 pr-2 border-r border-zinc-700">
                <button onClick={() => editor.chain().focus().deleteSelection().run()} className="p-1.5 text-red-400 hover:bg-red-500/20 rounded-md transition-colors" title="删除图片">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Horizontal Rule Toolbar */}
        {hrToolbarPos && editor && (
          <div 
            className="fixed z-[1000] flex flex-col gap-2 p-2 bg-zinc-900 rounded-lg shadow-xl border border-zinc-800 animate-in fade-in zoom-in duration-200 -translate-x-1/2"
            style={{ 
              top: hrToolbarPos.top, 
              left: Math.max(120, Math.min(hrToolbarPos.left, window.innerWidth - 120)) 
            }}
          >
            <div className="flex items-center gap-1">
              <div className="flex items-center gap-0.5 pr-2 border-r border-zinc-700">
                {hrWidths.map(w => (
                  <button 
                    key={w} 
                    onClick={() => editor.chain().focus().updateAttributes('horizontalRule', { width: w }).run()}
                    className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${editor.getAttributes('horizontalRule').width === w ? 'bg-white text-black' : 'text-zinc-400 hover:bg-zinc-800'}`}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-0.5 px-2 border-r border-zinc-700">
                <button onClick={() => editor.chain().focus().updateAttributes('horizontalRule', { textAlign: 'left' }).run()} className="p-1 text-white hover:bg-zinc-800 rounded"><AlignLeft className="w-3 h-3" /></button>
                <button onClick={() => editor.chain().focus().updateAttributes('horizontalRule', { textAlign: 'center' }).run()} className="p-1 text-white hover:bg-zinc-800 rounded"><AlignCenter className="w-3 h-3" /></button>
                <button onClick={() => editor.chain().focus().updateAttributes('horizontalRule', { textAlign: 'right' }).run()} className="p-1 text-white hover:bg-zinc-800 rounded"><AlignRight className="w-3 h-3" /></button>
              </div>
              <button onClick={() => editor.chain().focus().deleteSelection().run()} className="p-1 text-red-400 hover:bg-red-500/20 rounded ml-1"><Trash2 className="w-3 h-3" /></button>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <BoxSelect className="w-3 h-3 text-zinc-400" />
                {hrHeights.map(h => (
                  <button 
                    key={h} 
                    onClick={() => editor.chain().focus().updateAttributes('horizontalRule', { height: h }).run()}
                    className={`w-4 h-4 rounded-sm border border-zinc-700 transition-all ${editor.getAttributes('horizontalRule').height === h ? 'ring-1 ring-white' : ''}`}
                    style={{ borderTopWidth: h, borderColor: 'white' }}
                  />
                ))}
              </div>
              <div className="w-px h-3 bg-zinc-700" />
              <div className="flex items-center gap-1">
                <Palette className="w-3 h-3 text-zinc-400" />
                {hrColors.map(c => (
                  <button 
                    key={c} 
                    onClick={() => editor.chain().focus().updateAttributes('horizontalRule', { color: c }).run()}
                    className={`w-3 h-3 rounded-full transition-all ${editor.getAttributes('horizontalRule').color === c ? 'ring-1 ring-white scale-110' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-zinc-700">
              <div className="flex items-center gap-1">
                <LineHeightIcon className="w-3 h-3 text-zinc-400" />
                {hrLineHeights.map(lh => (
                  <button 
                    key={lh} 
                    onClick={() => editor.chain().focus().updateAttributes('horizontalRule', { lineHeight: lh }).run()}
                    className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${editor.getAttributes('horizontalRule').lineHeight === lh ? 'bg-white text-black' : 'text-zinc-400 hover:bg-zinc-800'}`}
                  >
                    {lh}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 ml-auto">
                <input 
                  type="text"
                  value={customHRLineHeight}
                  onChange={(e) => setCustomHRLineHeight(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      e.stopPropagation();
                      const val = customHRLineHeight.trim();
                      if (val) {
                        const formatted = isNaN(Number(val)) ? val : `${val}rem`;
                        editor.chain().focus().updateAttributes('horizontalRule', { lineHeight: formatted }).run();
                        setCustomHRLineHeight('');
                      }
                    }
                  }}
                  placeholder="自定义..."
                  className="w-16 h-5 bg-zinc-800 border border-zinc-700 rounded text-[10px] px-1 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        )}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};
