"use client";

import { ArrowLeft, Check, Copy } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { DateGuide } from "@/data/dateMenu";

const STORAGE_ERROR = "__storage_error__";
const memoryChecklistSnapshots = new Map<string, string>();
const memoryOnlyKeys = new Set<string>();

function getChecklistEventName(storageKey: string): string {
  return `${storageKey}:change`;
}

function createChecklistStore(storageKey: string) {
  const eventName = getChecklistEventName(storageKey);

  return {
    subscribe(onStoreChange: () => void) {
      window.addEventListener("storage", onStoreChange);
      window.addEventListener(eventName, onStoreChange);
      return () => {
        window.removeEventListener("storage", onStoreChange);
        window.removeEventListener(eventName, onStoreChange);
      };
    },
    getSnapshot(): string | null {
      if (memoryOnlyKeys.has(storageKey)) {
        return STORAGE_ERROR + (memoryChecklistSnapshots.get(storageKey) ?? "");
      }

      try {
        const value = window.localStorage.getItem(storageKey);
        if (value !== null) {
          memoryChecklistSnapshots.set(storageKey, value);
        } else {
          memoryChecklistSnapshots.delete(storageKey);
        }
        return value;
      } catch {
        return STORAGE_ERROR + (memoryChecklistSnapshots.get(storageKey) ?? "");
      }
    },
    persist(checkedIds: string[]): boolean {
      const serialized = JSON.stringify(checkedIds);
      try {
        window.localStorage.setItem(storageKey, serialized);
        memoryChecklistSnapshots.set(storageKey, serialized);
        memoryOnlyKeys.delete(storageKey);
        window.dispatchEvent(new Event(eventName));
        return true;
      } catch {
        memoryChecklistSnapshots.set(storageKey, serialized);
        memoryOnlyKeys.add(storageKey);
        window.dispatchEvent(new Event(eventName));
        return false;
      }
    },
  };
}

function parseCheckedIds(
  rawValue: string | null,
  validIds: ReadonlySet<string>,
): string[] {
  if (!rawValue) return [];

  try {
    const parsed: unknown = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is string =>
        typeof item === "string" && validIds.has(item),
    );
  } catch {
    return [];
  }
}

function formatGuidePlainText(
  title: string,
  guide: DateGuide,
  checkedIdSet: ReadonlySet<string>,
): string {
  const checklistLines = guide.checklist.map(
    (item) => `- [${checkedIdSet.has(item.id) ? "x" : " "}] ${item.label}`,
  );
  const timelineLines = guide.timeline.map(
    (step) => `- ${step.time} — ${step.description}`,
  );

  return [
    title,
    guide.schedule,
    "",
    guide.checklistHeading,
    ...checklistLines,
    "",
    guide.timelineHeading,
    ...timelineLines,
    "",
    guide.startingLineHeading,
    `"${guide.startingLine}"`,
  ].join("\n");
}

type DateGuideViewProps = {
  title: string;
  guide: DateGuide;
  onBackToMenu: () => void;
  onNotice?: (message: string) => void;
};

export function DateGuideView({
  title,
  guide,
  onBackToMenu,
  onNotice,
}: DateGuideViewProps) {
  const store = useMemo(
    () => createChecklistStore(guide.storageKey),
    [guide.storageKey],
  );
  const rawSnapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => null,
  );
  const validIds = useMemo(
    () => new Set(guide.checklist.map((item) => item.id)),
    [guide.checklist],
  );
  const storedValue = rawSnapshot?.startsWith(STORAGE_ERROR)
    ? rawSnapshot.slice(STORAGE_ERROR.length) || null
    : rawSnapshot;
  const checkedIds = useMemo(
    () => parseCheckedIds(storedValue, validIds),
    [storedValue, validIds],
  );
  const checkedIdSet = useMemo(() => new Set(checkedIds), [checkedIds]);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const toggleItem = (itemId: string) => {
    const nextIds = checkedIdSet.has(itemId)
      ? checkedIds.filter((id) => id !== itemId)
      : [...checkedIds, itemId];
    const saved = store.persist(nextIds);
    if (!saved) {
      onNotice?.(
        "This browser can’t save your checklist. Your ticks will stay here until you close this tab.",
      );
    } else {
      onNotice?.("");
    }
  };

  const handleCopyChecklist = async () => {
    const text = formatGuidePlainText(title, guide, checkedIdSet);

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotice?.("");
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2200);
    } catch {
      setCopied(false);
      onNotice?.(
        "Clipboard access isn’t available here. You can copy the plan above.",
      );
    }
  };

  return (
    <div className="guide-layout">
      <header className="guide-header">
        <span className="guide-status-badge">
          <span className="available-dot" aria-hidden="true" />
          {guide.statusBadge}
        </span>
        <h1 id="prep-title" className="guide-title">
          {title}
        </h1>
        <p className="guide-schedule">{guide.schedule}</p>
        <p className="guide-intro">{guide.intro}</p>
      </header>

      <div className="guide-card paper-card">
        <section className="guide-section" aria-labelledby="guide-bring-heading">
          <div className="guide-section-header">
            <h2 id="guide-bring-heading" className="prep-label">
              {guide.checklistHeading.toUpperCase()}
            </h2>
            <span className="guide-progress" aria-live="polite">
              {checkedIds.length} / {guide.checklist.length}
            </span>
          </div>

          <ul className="guide-checklist">
            {guide.checklist.map((item) => {
              const checked = checkedIdSet.has(item.id);

              return (
                <li key={item.id}>
                  <label
                    className={`guide-check-item${checked ? " is-checked" : ""}`}
                  >
                    <input
                      className="guide-check-input"
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span className="guide-check-box" aria-hidden="true">
                      {checked && <Check size={12} strokeWidth={2.5} />}
                    </span>
                    <span className="guide-check-label">{item.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="guide-divider" aria-hidden="true" />

        <section
          className="guide-section"
          aria-labelledby="guide-timeline-heading"
        >
          <h2 id="guide-timeline-heading" className="prep-label">
            {guide.timelineHeading.toUpperCase()}
          </h2>

          <ol className="guide-timeline">
            {guide.timeline.map((step) => (
              <li key={step.time} className="guide-timeline-step">
                <span className="guide-timeline-dot" aria-hidden="true" />
                <div className="guide-timeline-content">
                  <p className="guide-timeline-time">{step.time}</p>
                  <p className="guide-timeline-description">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="guide-divider" aria-hidden="true" />

        <section
          className="guide-section"
          aria-labelledby="guide-starting-line-heading"
        >
          <div className="guide-quote-card">
            <h2 id="guide-starting-line-heading" className="prep-label">
              {guide.startingLineHeading.toUpperCase()}
            </h2>
            <p className="guide-quote-text">
              &ldquo;{guide.startingLine}&rdquo;
            </p>
          </div>
        </section>
      </div>

      <nav className="guide-actions" aria-label="Guide actions">
        <button
          className="text-link back-link guide-back-link"
          onClick={onBackToMenu}
          type="button"
        >
          <ArrowLeft size={15} />
          Back to menu
        </button>

        <button
          className={`guide-copy-button${copied ? " is-copied" : ""}`}
          onClick={handleCopyChecklist}
          type="button"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied!" : "Copy checklist"}
        </button>
      </nav>
    </div>
  );
}
