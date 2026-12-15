// Classcipe whiteboard tools shown beside the main toolbar:
// - Hand button: turns "move board" mode on/off. Outside this mode the board stays fixed
//   (see App.tsx: wheel/space/middle-button/two-finger panning and zooming are disabled).
// - Pen style button: enabled for the pencil, arrow and line tools; opens a small panel with
//   colour, opacity and stroke size for new strokes.
import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { AppState } from "../types";
import { CLASSCIPE_PEN_STYLE_TOOLS } from "../shapes";
import { updateActiveTool } from "../utils";
import { Island } from "./Island";
import "./ClasscipeTools.scss";

const PEN_COLORS = [
  "#1e1e1e",
  "#9fa8b2",
  "#e085f4",
  "#ae3ec9",
  "#4465e9",
  "#4ba1f1",
  "#f1ac4b",
  "#e16919",
  "#099268",
  "#4cb05e",
  "#f87777",
  "#e03131",
];

const PEN_SIZES = [
  { label: "S", width: 1 },
  { label: "M", width: 2 },
  { label: "L", width: 4 },
  { label: "XL", width: 8 },
];

const HandIcon = (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 11V6a2 2 0 0 0-4 0v0" />
    <path d="M14 10V4a2 2 0 0 0-4 0v2" />
    <path d="M10 10.5V6a2 2 0 0 0-4 0v8" />
    <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
  </svg>
);

const PenStyleIcon = (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 9c2.5-3 5-4 4-1.5S4 14 6.5 13s6.5-6 7-4-6 8.5-3.5 8 6-5.5 7-4.5-2 4-1 4.5" />
  </svg>
);

export const ClasscipeTools = ({
  appState,
  setAppState,
}: {
  appState: AppState;
  setAppState: React.Component<any, AppState>["setState"];
}) => {
  const [isPenPanelOpen, setIsPenPanelOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const penStyleEnabled = CLASSCIPE_PEN_STYLE_TOOLS.includes(
    appState.activeTool.type,
  );

  // close the panel when the tool changes away from pencil/arrow/line
  useEffect(() => {
    if (!penStyleEnabled) {
      setIsPenPanelOpen(false);
    }
  }, [penStyleEnabled]);

  // close the panel when clicking/drawing anywhere else
  useEffect(() => {
    if (!isPenPanelOpen) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsPenPanelOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () =>
      document.removeEventListener("pointerdown", onPointerDown, true);
  }, [isPenPanelOpen]);

  const togglePanMode = () => {
    if (appState.classcipePanMode) {
      setAppState({ classcipePanMode: false });
    } else {
      setIsPenPanelOpen(false);
      setAppState({
        classcipePanMode: true,
        activeTool: updateActiveTool(appState, { type: "selection" }),
        multiElement: null,
        selectedElementIds: {},
      });
    }
  };

  return (
    <div className="classcipe-tools" ref={wrapperRef}>
      <Island padding={1} className="classcipe-tools__island">
        <button
          type="button"
          className={clsx("classcipe-tools__btn", {
            "classcipe-tools__btn--active": appState.classcipePanMode,
          })}
          title="Move the whiteboard"
          aria-label="Move the whiteboard"
          aria-pressed={appState.classcipePanMode}
          data-testid="classcipe-hand"
          onClick={togglePanMode}
        >
          {HandIcon}
        </button>
        <button
          type="button"
          className={clsx("classcipe-tools__btn", {
            "classcipe-tools__btn--active": isPenPanelOpen,
          })}
          title="Pen colour & size"
          aria-label="Pen colour & size"
          data-testid="classcipe-pen-style"
          disabled={!penStyleEnabled}
          style={{
            color: penStyleEnabled
              ? appState.currentItemStrokeColor
              : undefined,
          }}
          onClick={() => setIsPenPanelOpen(!isPenPanelOpen)}
        >
          {PenStyleIcon}
        </button>
      </Island>
      {isPenPanelOpen && penStyleEnabled && (
        <Island padding={2} className="classcipe-tools__panel">
          <div className="classcipe-tools__colors">
            {PEN_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                className={clsx("classcipe-tools__color", {
                  "classcipe-tools__option--on":
                    appState.currentItemStrokeColor.toLowerCase() === color,
                })}
                onClick={() => setAppState({ currentItemStrokeColor: color })}
              >
                <span style={{ background: color }} />
              </button>
            ))}
          </div>
          <input
            className="classcipe-tools__opacity"
            type="range"
            min="10"
            max="100"
            step="10"
            title="Opacity"
            value={appState.currentItemOpacity}
            onChange={(event) =>
              setAppState({ currentItemOpacity: Number(event.target.value) })
            }
          />
          <div className="classcipe-tools__sep" />
          <div className="classcipe-tools__sizes">
            {PEN_SIZES.map(({ label, width }) => (
              <button
                key={label}
                type="button"
                className={clsx("classcipe-tools__size", {
                  "classcipe-tools__option--on":
                    appState.currentItemStrokeWidth === width,
                })}
                onClick={() => setAppState({ currentItemStrokeWidth: width })}
              >
                {label}
              </button>
            ))}
          </div>
        </Island>
      )}
    </div>
  );
};

// ---- Dotted background ------------------------------------------------------
// A soft dot grid behind the strokes on every whiteboard. It sits above the canvases but below the
// toolbars, ignores the pointer, and multiplies with what's under it, so on a white board you see
// grey dots and strokes stay crisp. Boards drawn transparently over a slide picture skip the dots
// while that picture shows behind them, so the slide stays clean.

const isSolidBackground = (color: string | undefined) => {
  if (!color) {
    return false;
  }
  const c = String(color).trim().toLowerCase();
  if (c === "transparent" || c === "none") {
    return false;
  }
  if (/^#[0-9a-f]{8}$/.test(c)) {
    return c.slice(7) !== "00"; // #rrggbbaa
  }
  if (/^#[0-9a-f]{4}$/.test(c)) {
    return c.slice(4) !== "0"; // #rgba
  }
  const rgba = c.match(/^rgba?\(([^)]+)\)$/);
  if (rgba) {
    const parts = rgba[1].split(/[\s,/]+/).filter(Boolean);
    return parts.length < 4 || parseFloat(parts[3]) > 0;
  }
  return true;
};

// Is a slide picture (img / video / canvas) showing directly behind this whiteboard's iframe?
// The first element under the iframe that isn't one of its own wrappers decides, so a white layer
// covering the slide counts as no picture. Only possible when the parent page is same-origin.
const isPictureBehindFrame = () => {
  try {
    const frame = window.frameElement;
    if (!frame) {
      return false;
    }
    const doc = frame.ownerDocument;
    const rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height || !doc.elementsFromPoint) {
      return false;
    }
    const points = [
      [0.5, 0.5],
      [0.25, 0.3],
      [0.75, 0.3],
      [0.25, 0.7],
      [0.75, 0.7],
    ];
    for (const [fx, fy] of points) {
      const list = doc.elementsFromPoint(
        rect.left + rect.width * fx,
        rect.top + rect.height * fy,
      );
      const index = list.indexOf(frame);
      if (index < 0) {
        continue;
      }
      for (const el of list.slice(index + 1)) {
        if (el.contains(frame)) {
          continue;
        }
        if (/^(IMG|VIDEO|CANVAS|PICTURE)$/.test(el.tagName)) {
          return true;
        }
        break;
      }
    }
    return false;
  } catch (error: any) {
    return false;
  }
};

export const ClasscipeDotGrid = ({
  viewBackgroundColor,
}: {
  viewBackgroundColor: string;
}) => {
  const [pictureBehind, setPictureBehind] = useState(false);
  const solid = isSolidBackground(viewBackgroundColor);

  useEffect(() => {
    if (solid) {
      return;
    }
    // the slide behind a see-through board can change at any time
    const check = () => setPictureBehind(isPictureBehindFrame());
    check();
    const timer = window.setInterval(check, 500);
    return () => window.clearInterval(timer);
  }, [solid]);

  if (!solid && pictureBehind) {
    return null;
  }
  return <div className="classcipe-dot-grid" aria-hidden="true" />;
};
