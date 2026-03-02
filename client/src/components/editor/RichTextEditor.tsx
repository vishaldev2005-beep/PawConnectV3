'use client';

import { useState, useCallback } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

type FormatTag =
  | 'b'
  | 'i'
  | 'h2'
  | 'h3'
  | 'ul'
  | 'ol'
  | 'a'
  | 'img';

interface ToolbarButton {
  label: string;
  tag: FormatTag;
  title: string;
}

const toolbarButtons: ToolbarButton[] = [
  { label: 'B', tag: 'b', title: 'Bold' },
  { label: 'I', tag: 'i', title: 'Italic' },
  { label: 'H2', tag: 'h2', title: 'Heading 2' },
  { label: 'H3', tag: 'h3', title: 'Heading 3' },
  { label: 'UL', tag: 'ul', title: 'Bullet List' },
  { label: 'OL', tag: 'ol', title: 'Ordered List' },
  { label: 'Link', tag: 'a', title: 'Insert Link' },
  { label: 'Img', tag: 'img', title: 'Insert Image' },
];

function wrapSelection(
  textarea: HTMLTextAreaElement,
  tag: FormatTag,
  currentValue: string
): string {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = currentValue.slice(start, end);

  const before = currentValue.slice(0, start);
  const after = currentValue.slice(end);
  let replacement = '';

  switch (tag) {
    case 'b':
      replacement = `<strong>${selected || 'bold text'}</strong>`;
      break;
    case 'i':
      replacement = `<em>${selected || 'italic text'}</em>`;
      break;
    case 'h2':
      replacement = `<h2>${selected || 'Heading'}</h2>`;
      break;
    case 'h3':
      replacement = `<h3>${selected || 'Heading'}</h3>`;
      break;
    case 'ul':
      replacement = `<ul>\n  <li>${selected || 'List item'}</li>\n</ul>`;
      break;
    case 'ol':
      replacement = `<ol>\n  <li>${selected || 'List item'}</li>\n</ol>`;
      break;
    case 'a': {
      const url = prompt('Enter URL:');
      if (!url) return currentValue;
      replacement = `<a href="${url}">${selected || 'link text'}</a>`;
      break;
    }
    case 'img': {
      const src = prompt('Enter image URL:');
      if (!src) return currentValue;
      replacement = `<img src="${src}" alt="${selected || 'image'}" />`;
      break;
    }
  }

  return before + replacement + after;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const [textareaRef, setTextareaRef] = useState<HTMLTextAreaElement | null>(
    null
  );

  const handleToolbarClick = useCallback(
    (tag: FormatTag) => {
      if (!textareaRef) return;
      const next = wrapSelection(textareaRef, tag, value);
      if (next !== value) {
        onChange(next);
      }
      textareaRef.focus();
    },
    [textareaRef, value, onChange]
  );

  return (
    <div className="w-full">
      <label className="mb-1 block text-sm font-medium text-gray-700">
        Rich Text Editor
        <span className="ml-2 text-xs font-normal text-gray-400">
          (HTML supported)
        </span>
      </label>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 rounded-t-md border border-b-0 border-gray-300 bg-gray-50 px-2 py-1.5">
        {toolbarButtons.map((btn) => (
          <button
            key={btn.tag + btn.label}
            type="button"
            title={btn.title}
            onClick={() => handleToolbarClick(btn.tag)}
            className="rounded px-2 py-1 text-xs font-semibold text-gray-700 transition-colors hover:bg-amber-100 hover:text-amber-700 focus:outline-none focus:ring-1 focus:ring-amber-400"
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Textarea */}
      <textarea
        ref={(el) => setTextareaRef(el)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={12}
        placeholder="Write your content here... You can use HTML tags for formatting."
        className="block w-full rounded-b-md border border-gray-300 px-3 py-2 font-mono text-sm placeholder:text-gray-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
      />

      <p className="mt-1 text-xs text-gray-400">
        Use the toolbar buttons to insert HTML tags, or type HTML directly.
      </p>
    </div>
  );
}
