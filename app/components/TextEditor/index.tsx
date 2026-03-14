"use client";

import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Bold,
  Grip,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  SquareCode,
} from "lucide-react";
import Toolbar, { type ToolbarButton } from "./Toolbar";

export type TextEditorValue = {
  html: string;
  text: string;
};

export type TextEditorHandle = {
  clear: () => void;
  focus: () => void;
  getValue: () => TextEditorValue;
};

type TextEditorProps = {
  onChange?: (value: TextEditorValue) => void;
  placeholder?: string;
  resetToken?: number;
  topRightSlot?: ReactNode;
};

function normalizeUrl(value: string) {
  if (/^[a-z][a-z\d+.-]*:/i.test(value)) {
    return value;
  }

  return `https://${value}`;
}

function readEditorValue(node: HTMLDivElement | null): TextEditorValue {
  if (!node) {
    return {
      html: "",
      text: "",
    };
  }

  return {
    html: node.innerHTML,
    text: node.innerText.replace(/\u00a0/g, " ").replace(/\n{3,}/g, "\n\n"),
  };
}

const TextEditor = forwardRef<TextEditorHandle, TextEditorProps>(function TextEditor(
  {
    onChange,
    placeholder = "Let the first sentence arrive without forcing it.",
    resetToken = 0,
    topRightSlot,
  },
  ref,
) {
  const shellRef = useRef<HTMLElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const selectionRef = useRef<Range | null>(null);
  const resizeStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startWidth: number;
    startHeight: number;
    maxWidth: number;
    maxHeight: number;
  } | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );

  useEffect(() => {
    return () => {
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, []);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!editorRef.current) {
      return;
    }

    editorRef.current.innerHTML = "";
    selectionRef.current = null;
    onChangeRef.current?.(readEditorValue(editorRef.current));
  }, [resetToken]);

  const saveSelection = () => {
    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
      return;
    }

    const range = selection.getRangeAt(0);

    if (!editorRef.current?.contains(range.commonAncestorContainer)) {
      return;
    }

    selectionRef.current = range.cloneRange();
  };

  const restoreSelection = () => {
    if (!selectionRef.current) {
      return;
    }

    const selection = window.getSelection();

    if (!selection) {
      return;
    }

    selection.removeAllRanges();
    selection.addRange(selectionRef.current);
  };

  const emitChange = () => {
    onChangeRef.current?.(readEditorValue(editorRef.current));
  };

  const focusEditor = () => {
    editorRef.current?.focus();
    restoreSelection();
  };

  const applyCommand = (command: string, value?: string) => {
    focusEditor();
    document.execCommand(command, false, value);
    saveSelection();
    emitChange();
  };

  const stopResize = () => {
    resizeStateRef.current = null;
    document.body.style.userSelect = "";
    document.body.style.cursor = "";
  };

  const handleResizeStart = (
    event: ReactPointerEvent<HTMLButtonElement>,
  ) => {
    if (!shellRef.current) {
      return;
    }

    const rect = shellRef.current.getBoundingClientRect();
    const parentRect = shellRef.current.parentElement?.getBoundingClientRect();

    resizeStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startWidth: rect.width,
      startHeight: rect.height,
      maxWidth: parentRect?.width ?? rect.width,
      maxHeight: parentRect?.height ?? rect.height,
    };

    document.body.style.userSelect = "none";
    document.body.style.cursor = "nwse-resize";
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleResizeMove = (
    event: ReactPointerEvent<HTMLButtonElement>,
  ) => {
    const state = resizeStateRef.current;

    if (!state || state.pointerId !== event.pointerId) {
      return;
    }

    const nextWidth = Math.min(
      Math.max(state.startWidth + event.clientX - state.startX, 420),
      state.maxWidth,
    );
    const nextHeight = Math.min(
      Math.max(state.startHeight + event.clientY - state.startY, 320),
      state.maxHeight,
    );

    setSize({
      width: nextWidth,
      height: nextHeight,
    });
  };

  const handleResizeEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (resizeStateRef.current?.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    stopResize();
  };

  const buttons: ToolbarButton[] = [
    {
      icon: Bold,
      label: "Bold",
      onClick: () => applyCommand("bold"),
    },
    {
      icon: Italic,
      label: "Italic",
      onClick: () => applyCommand("italic"),
    },
    {
      icon: SquareCode,
      label: "Code Block",
      onClick: () => applyCommand("formatBlock", "<pre>"),
    },
    {
      icon: Link2,
      label: "Link",
      onClick: () => {
        const value = window.prompt("Enter a URL");

        if (!value?.trim()) {
          return;
        }

        applyCommand("createLink", normalizeUrl(value.trim()));
      },
    },
    {
      icon: Heading1,
      label: "Heading 1",
      onClick: () => applyCommand("formatBlock", "<h1>"),
    },
    {
      icon: Heading2,
      label: "Heading 2",
      onClick: () => applyCommand("formatBlock", "<h2>"),
    },
    {
      icon: Heading3,
      label: "Heading 3",
      onClick: () => applyCommand("formatBlock", "<h3>"),
    },
  ];

  useImperativeHandle(
    ref,
    () => ({
      clear: () => {
        if (!editorRef.current) {
          return;
        }

        editorRef.current.innerHTML = "";
        selectionRef.current = null;
        onChangeRef.current?.(readEditorValue(editorRef.current));
      },
      focus: () => {
        editorRef.current?.focus();

        if (!selectionRef.current) {
          return;
        }

        const selection = window.getSelection();

        if (!selection) {
          return;
        }

        selection.removeAllRanges();
        selection.addRange(selectionRef.current);
      },
      getValue: () => readEditorValue(editorRef.current),
    }),
    [],
  );

  const shellStyle = useMemo<CSSProperties>(
    () => ({
      resize: "none",
      ...(size
        ? {
            width: `${size.width}px`,
            height: `${size.height}px`,
          }
        : {}),
    }),
    [size],
  );

  return (
    <section
      ref={shellRef}
      style={shellStyle}
      className="text-editor-shell relative mx-auto flex h-full min-h-[32rem] min-w-0 w-full max-w-full flex-col overflow-hidden rounded-[1.8rem] border border-granite/28 bg-[linear-gradient(180deg,rgb(226_216_220_/_0.72),rgb(203_192_198_/_0.84))] shadow-[0_24px_80px_rgb(43_48_50_/_0.18)] sm:min-w-[26rem]"
    >
      {topRightSlot ? (
        <div className="absolute right-5 top-5 z-20">{topRightSlot}</div>
      ) : null}

      <Toolbar buttons={buttons} hasTrailingAction={Boolean(topRightSlot)} />

      <div className="min-h-0 flex-1 px-7 pb-10 pt-8 sm:px-10 sm:pb-12 sm:pt-9">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          className="editor-surface h-full min-h-[20rem] w-full overflow-y-auto text-ink caret-granite focus:outline-none focus-visible:outline-none"
          style={{
            outline: "none",
            border: 0,
            boxShadow: "none",
            WebkitTapHighlightColor: "transparent",
          }}
          onBlur={saveSelection}
          onInput={() => {
            saveSelection();
            emitChange();
          }}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
        />
      </div>

      <button
        type="button"
        aria-label="Resize editor"
        title="Resize editor"
        onMouseDown={(event) => event.preventDefault()}
        onPointerDown={handleResizeStart}
        onPointerMove={handleResizeMove}
        onPointerUp={handleResizeEnd}
        onPointerCancel={handleResizeEnd}
        className="absolute bottom-2 right-2 flex h-10 w-10 cursor-nwse-resize items-end justify-end rounded-full text-granite/55 touch-none select-none focus:outline-none"
      >
        <Grip className="h-6 w-6 rotate-[-45deg]" strokeWidth={2} />
      </button>
    </section>
  );
});

export default TextEditor;
