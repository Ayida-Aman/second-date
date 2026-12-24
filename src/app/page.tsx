"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock3,
  Copy,
  Heart,
  LockKeyhole,
  RotateCcw,
  Sparkles,
  Star,
  Ticket,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type SetStateAction,
} from "react";
import { DateGuideView } from "@/components/DateGuideView";
import {
  categories,
  dateMenu,
  type DateCategoryFilter,
  type DateOption,
} from "@/data/dateMenu";

const STORAGE_KEY = "nay:v2:rsvp";
const STORAGE_EVENT = "nay:v2:rsvp:change";
const STORAGE_ERROR = "__storage_error__";
let memorySelectionSnapshot: string | null = null;
let memoryOnlySelection = false;

type Screen = "intro" | "menu" | "prep" | "receipt";
type SavedSelection = {
  mainPickId: string | null;
  backupPickId: string | null;
  prepChoice: string | null;
  prepRecommendation: string | null;
};

const emptySelection: SavedSelection = {
  mainPickId: null,
  backupPickId: null,
  prepChoice: null,
  prepRecommendation: null,
};

function subscribeToSelection(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(STORAGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(STORAGE_EVENT, onStoreChange);
  };
}

function getSelectionSnapshot() {
  if (memoryOnlySelection) {
    return STORAGE_ERROR + (memorySelectionSnapshot ?? "");
  }

  try {
    memorySelectionSnapshot = window.localStorage.getItem(STORAGE_KEY);
    return memorySelectionSnapshot;
  } catch {
    return STORAGE_ERROR + (memorySelectionSnapshot ?? "");
  }
}

function persistSelection(selection: SavedSelection) {
  const serializedSelection = JSON.stringify(selection);
  try {
    window.localStorage.setItem(STORAGE_KEY, serializedSelection);
    memorySelectionSnapshot = serializedSelection;
    memoryOnlySelection = false;
    window.dispatchEvent(new Event(STORAGE_EVENT));
    return true;
  } catch {
    memorySelectionSnapshot = serializedSelection;
    memoryOnlySelection = true;
    window.dispatchEvent(new Event(STORAGE_EVENT));
    return false;
  }
}

const isAvailable = (date: DateOption | undefined): date is DateOption =>
  Boolean(date && date.status === "available");

function isChoiceMissing(date: DateOption | undefined, selection: SavedSelection) {
  if (!date?.choice) return false;
  if (date.choice.type === "text") return !selection.prepChoice?.trim();
  if (!selection.prepChoice) return true;

  return (
    date.choice.recommendation?.optionLabel === selection.prepChoice &&
    !selection.prepRecommendation?.trim()
  );
}

function getSavedSelection(value: string | null): SavedSelection | null {
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return null;

    const selection = parsed as Record<string, unknown>;
    const mainPickId =
      typeof selection.mainPickId === "string" &&
      dateMenu.some(
        (date) => date.id === selection.mainPickId && isAvailable(date),
      )
        ? selection.mainPickId
        : null;
    const backupPickId =
      typeof selection.backupPickId === "string" &&
      dateMenu.some(
        (date) => date.id === selection.backupPickId && isAvailable(date),
      )
        ? selection.backupPickId
        : null;
    const mainPick = dateMenu.find((date) => date.id === mainPickId);
    const prepChoice =
      typeof selection.prepChoice === "string" &&
      ((mainPick?.choice?.type === "options" &&
        (mainPick.choice.options.includes(selection.prepChoice) ||
          mainPick.choice.recommendation?.optionLabel ===
            selection.prepChoice)) ||
        (mainPick?.choice?.type === "text" &&
          Boolean(selection.prepChoice.trim())))
        ? selection.prepChoice
        : null;
    const prepRecommendation =
      typeof selection.prepRecommendation === "string" &&
      mainPick?.choice?.type === "options" &&
      mainPick.choice.recommendation?.optionLabel === prepChoice &&
      Boolean(selection.prepRecommendation.trim())
        ? selection.prepRecommendation
        : null;

    return {
      mainPickId,
      backupPickId: backupPickId === mainPickId ? null : backupPickId,
      prepChoice,
      prepRecommendation,
    };
  } catch {
    return null;
  }
}

function DateTicket({
  mainPick,
  backupPick,
  selectedChoice,
}: {
  mainPick: DateOption;
  backupPick: DateOption | undefined;
  selectedChoice: string | null;
}) {
  return (
    <div className="ticket-card">
      <div className="ticket-top">
        <div>
          <p className="eyebrow">YOUR FRIDAY RSVP</p>
          <h2 className="ticket-title">It&apos;s a date.</h2>
        </div>
        <div className="ticket-icon" aria-hidden="true">
          <Ticket size={21} strokeWidth={1.6} />
        </div>
      </div>

      <div className="ticket-divider" />

      <div className="ticket-main-pick">
        <p className="ticket-label">THE PLAN</p>
        <p className="ticket-date-title">{mainPick.title}</p>
        <p className="ticket-time">
          FRIDAY <span aria-hidden="true">·</span> {mainPick.time}
        </p>
      </div>

      {selectedChoice && mainPick.choice && (
        <div className="ticket-backup">
          <p className="ticket-label">
            {mainPick.choice.summaryLabel.toUpperCase()}
          </p>
          <p>{selectedChoice}</p>
        </div>
      )}

      {backupPick && (
        <div className="ticket-backup">
          <p className="ticket-label">JUST IN CASE</p>
          <p>{backupPick.title}</p>
        </div>
      )}

      <div className="ticket-divider ticket-divider-bottom" />

      <div className="ticket-foot">
        <span>ONE GOOD EVENING, TOGETHER</span>
        <span className="ticket-code">NAY · 002</span>
      </div>
      <span className="ticket-notch ticket-notch-left" aria-hidden="true" />
      <span className="ticket-notch ticket-notch-right" aria-hidden="true" />
    </div>
  );
}

function FiveMinuteTimer({ durationSeconds }: { durationSeconds: number }) {
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const timeoutId = window.setTimeout(() => {
      const remaining = Math.max(0, secondsLeft - 1);
      setSecondsLeft(remaining);
      if (remaining === 0) setIsRunning(false);
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [isRunning, secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");

  return (
    <div className="timer-card">
      <div className="timer-copy">
        <p className="eyebrow">A LITTLE FRIENDLY TIMER</p>
        <p>Five minutes. Two very serious portraits.</p>
      </div>
      <div className="timer-display" role="timer" aria-live="off">
        {minutes}:{seconds}
      </div>
      <div className="timer-controls">
        <button
          className="button button-dark timer-start"
          onClick={() => setIsRunning((running) => !running)}
          disabled={secondsLeft === 0}
          type="button"
        >
          {isRunning ? "Pause" : secondsLeft === 0 ? "Time's up" : "Start timer"}
        </button>
        <button
          className="icon-button timer-reset"
          onClick={() => {
            setIsRunning(false);
            setSecondsLeft(durationSeconds);
          }}
          type="button"
          aria-label="Reset five-minute timer"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const reduceMotion = useReducedMotion();
  const savedValue = useSyncExternalStore(
    subscribeToSelection,
    getSelectionSnapshot,
    () => null,
  );
  const storageBlocked = savedValue?.startsWith(STORAGE_ERROR) ?? false;
  const storedSelectionValue = storageBlocked
    ? savedValue?.slice(STORAGE_ERROR.length) || null
    : savedValue;
  const savedSelection = getSavedSelection(storedSelectionValue);
  const selection = savedSelection ?? emptySelection;
  const [screen, setScreenState] = useState<Screen>("intro");
  const [hasNavigated, setHasNavigated] = useState(false);
  const [category, setCategory] = useState<DateCategoryFilter>("All");
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");

  const mainPick = dateMenu.find((date) => date.id === selection.mainPickId);
  const backupPick = dateMenu.find(
    (date) => date.id === selection.backupPickId,
  );
  const selectedChoice =
    mainPick?.choice?.type === "options" &&
    mainPick.choice.recommendation?.optionLabel === selection.prepChoice
      ? selection.prepRecommendation
      : selection.prepChoice;
  const visibleScreen =
    !hasNavigated && selection.mainPickId
      ? mainPick?.guide || isChoiceMissing(mainPick, selection)
        ? "prep"
        : "receipt"
      : screen;
  const persistedNotice =
    storageBlocked
      ? "This browser can’t save tickets. Your pick will stay here until you close this tab."
      : storedSelectionValue && !savedSelection
        ? "Your old ticket couldn’t be read, so you can start fresh."
        : "";
  const filteredDates = useMemo(
    () =>
      category === "All"
        ? dateMenu
        : dateMenu.filter((date) => date.category === category),
    [category],
  );

  const setScreen = (nextScreen: Screen) => {
    setHasNavigated(true);
    setScreenState(nextScreen);
  };

  const setSelection = (update: SetStateAction<SavedSelection>) => {
    const nextSelection =
      typeof update === "function" ? update(selection) : update;
    if (persistSelection(nextSelection)) {
      setNotice("");
    } else {
      setNotice("This browser can’t save tickets. Your pick will stay here until you close this tab.");
    }
  };

  const chooseMainPick = (date: DateOption) => {
    if (!isAvailable(date)) return;
    setSelection((current) => ({
      ...current,
      mainPickId: date.id,
      backupPickId:
        current.backupPickId === date.id ? null : current.backupPickId,
      prepChoice: current.mainPickId === date.id ? current.prepChoice : null,
      prepRecommendation:
        current.mainPickId === date.id ? current.prepRecommendation : null,
    }));
    setNotice("");
    setScreen("prep");
  };

  const toggleBackupPick = (date: DateOption) => {
    if (!isAvailable(date)) return;
    if (selection.mainPickId === date.id) {
      setNotice("Your main pick is already the plan. Choose another for a backup.");
      return;
    }
    setSelection((current) => ({
      ...current,
      backupPickId: current.backupPickId === date.id ? null : date.id,
    }));
    setNotice("");
  };

  const copySummary = async () => {
    if (!mainPick) return;

    const summary = [
      "Friday date RSVP ✨",
      `Main pick: ${mainPick.title} — Friday at ${mainPick.time}`,
      selectedChoice && mainPick.choice
        ? `${mainPick.choice.summaryLabel}: ${selectedChoice}`
        : null,
      backupPick ? `Backup pick: ${backupPick.title}` : null,
      "Looking forward to it 💛",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setNotice("");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      setNotice(
        "Clipboard access isn’t available here. You can copy the ticket details above.",
      );
    }
  };

  const startOver = () => {
    setSelection(emptySelection);
    setScreen("menu");
    setNotice("");
  };

  const screenMotion = reduceMotion
    ? { initial: false, animate: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.24, ease: "easeOut" as const },
      };

  return (
    <main className="app-shell">
      <header className="site-header">
        <a
          className="brand-mark"
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            setScreen("intro");
          }}
          aria-label="Second Date home"
        >
          <span className="brand-icon" aria-hidden="true">
            <Heart size={15} strokeWidth={1.8} />
          </span>
          <span>the second date</span>
        </a>
        <p className="header-note">A LITTLE SOMETHING TO LOOK FORWARD TO</p>
      </header>

      <div className="page-content">
        <div className="date-stamp">
          <span className="stamp-line" />
          <span>MADE FOR US</span>
          <span className="stamp-line" />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {visibleScreen === "intro" && (
            <motion.section
              className="intro-screen"
              key="intro"
              {...screenMotion}
              aria-labelledby="intro-title"
            >
              <div className="intro-card paper-card">
                <div className="intro-sparkle" aria-hidden="true">
                  <Sparkles size={22} strokeWidth={1.5} />
                </div>
                <p className="eyebrow">AN INVITATION, JUST FOR YOU</p>
                <h1 id="intro-title">
                  Second date,
                  <br />
                  <em>your call.</em>
                </h1>
                <p className="intro-copy">
                  A few little plans for Friday. Pick the one that feels like
                  us, and I&apos;ll save you a seat.
                </p>
                <button
                  className="button button-terracotta intro-button"
                  onClick={() => setScreen("menu")}
                  type="button"
                >
                  Browse the menu
                  <ArrowRight size={17} />
                </button>
                <div className="intro-footnote">
                  <Heart size={13} fill="currentColor" />
                  <span>Thought up with love, obviously</span>
                </div>
              </div>
              <p className="intro-side-note">NO WRONG ANSWERS, ONLY US</p>
            </motion.section>
          )}

          {visibleScreen === "menu" && (
            <motion.section
              className="menu-screen"
              key="menu"
              {...screenMotion}
              aria-labelledby="menu-title"
            >
              <div className="section-heading">
                <button
                  className="text-link back-link"
                  onClick={() => setScreen("intro")}
                  type="button"
                >
                  <ArrowLeft size={15} />
                  Back
                </button>
                <p className="eyebrow">THE FRIDAY EDITION</p>
                <h1 id="menu-title">
                  Pick our <em>kind</em> of evening.
                </h1>
                <p className="section-subtitle">
                  Choose one main plan. Save a backup if another one catches
                  your eye.
                </p>
              </div>

              <div className="menu-toolbar">
                <div
                  className="category-tabs"
                  role="group"
                  aria-label="Filter by category"
                >
                  {categories.map((item) => (
                    <button
                      className={`category-tab${category === item ? " active" : ""}`}
                      key={item}
                      onClick={() => setCategory(item)}
                      type="button"
                      aria-pressed={category === item}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <p className="menu-hint">
                  <Bookmark size={13} />
                  Tap the bookmark for a backup
                </p>
              </div>

              <div className="date-grid">
                {filteredDates.map((date, index) => {
                  const available = isAvailable(date);
                  const selectedBackup = selection.backupPickId === date.id;

                  return (
                    <motion.article
                      className={`date-card${available ? "" : " date-card-locked"}`}
                      key={date.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.22,
                        delay: reduceMotion ? 0 : index * 0.035,
                      }}
                    >
                      <div className="card-topline">
                        <span className="category-label">{date.category}</span>
                        {available ? (
                          <span className="available-badge">
                            <span className="available-dot" />
                            <Clock3 size={12} />
                            FRIDAY · {date.time}
                          </span>
                        ) : (
                          <span className="coming-badge">
                            <LockKeyhole size={12} />
                            Coming soon InshaAllah
                          </span>
                        )}
                      </div>
                      <h2 className="date-card-title">{date.title}</h2>
                      <p className="date-card-description">{date.description}</p>
                      <div className="date-card-actions">
                        {available ? (
                          <>
                            <button
                              className="choose-link"
                              onClick={() => chooseMainPick(date)}
                              type="button"
                            >
                              Choose this
                              <ArrowRight size={15} />
                            </button>
                            <button
                              className={`backup-button${selectedBackup ? " is-saved" : ""}`}
                              onClick={() => toggleBackupPick(date)}
                              type="button"
                              aria-label={`${selectedBackup ? "Remove" : "Save"} ${date.title} ${selectedBackup ? "as" : "as a"} backup pick`}
                              aria-pressed={selectedBackup}
                            >
                              {selectedBackup ? (
                                <Star size={16} fill="currentColor" />
                              ) : (
                                <Bookmark size={16} />
                              )}
                              {selectedBackup ? "Backup saved" : "Save backup"}
                            </button>
                          </>
                        ) : (
                          <button
                            className="locked-note"
                            onClick={() =>
                              setNotice(
                                "Saving this one for a future date InshaAllah.",
                              )
                            }
                            type="button"
                          >
                            <LockKeyhole size={13} />
                            A plan for another time
                          </button>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
              <div className="menu-bottom-note">
                <span>12 little ideas</span>
                <span aria-hidden="true">·</span>
                <span>One very good Friday</span>
              </div>
            </motion.section>
          )}

          {visibleScreen === "prep" && mainPick && (
            <motion.section
              className={mainPick.guide ? "guide-screen" : "prep-screen"}
              key="prep"
              {...screenMotion}
              aria-labelledby="prep-title"
            >
              {mainPick.guide ? (
                <DateGuideView
                  title={mainPick.title}
                  guide={mainPick.guide}
                  onBackToMenu={() => setScreen("menu")}
                  onNotice={setNotice}
                />
              ) : (
                <>
              <button
                className="text-link back-link"
                onClick={() => setScreen("menu")}
                type="button"
              >
                <ArrowLeft size={15} />
                Change pick
              </button>

              <div className="prep-heading">
                <div className="prep-heading-icon" aria-hidden="true">
                  <Heart size={20} />
                </div>
                <p className="eyebrow">A TINY PREP CARD</p>
                <h1 id="prep-title">{mainPick.title}</h1>
                <p className="prep-time">
                  <Clock3 size={15} />
                  FRIDAY · {mainPick.time}
                </p>
              </div>

              <div className="prep-content paper-card">
                <p className="prep-label">A FEW LITTLE THINGS</p>
                <ul className="checklist">
                  {mainPick.checklist.map((item) => (
                    <li key={item}>
                      <span className="check-circle">
                        <Check size={12} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>

                {mainPick.choice?.type === "options" && (
                  <fieldset className="choice-picker">
                    <legend>{mainPick.choice.prompt}</legend>
                    <div className="choice-options">
                      {mainPick.choice.options.map((option) => (
                        <label className="choice-option" key={option}>
                          <input
                            type="radio"
                            name={`prep-choice-${mainPick.id}`}
                            value={option}
                            checked={selection.prepChoice === option}
                            onChange={() =>
                              setSelection((current) => ({
                                ...current,
                                prepChoice: option,
                                prepRecommendation: null,
                              }))
                            }
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                      {mainPick.choice.recommendation && (
                        <label className="choice-option" key="recommendation">
                          <input
                            type="radio"
                            name={`prep-choice-${mainPick.id}`}
                            value={mainPick.choice.recommendation.optionLabel}
                            checked={
                              selection.prepChoice ===
                              mainPick.choice.recommendation.optionLabel
                            }
                            onChange={() =>
                              setSelection((current) => ({
                                ...current,
                                prepChoice:
                                  mainPick.choice?.type === "options"
                                    ? mainPick.choice.recommendation?.optionLabel ??
                                      null
                                    : null,
                                prepRecommendation: null,
                              }))
                            }
                          />
                          <span>
                            {mainPick.choice.recommendation.optionLabel}
                          </span>
                        </label>
                      )}
                    </div>
                  </fieldset>
                )}

                {mainPick.choice?.type === "options" &&
                  mainPick.choice.recommendation &&
                  selection.prepChoice ===
                    mainPick.choice.recommendation.optionLabel && (
                    <label className="choice-picker choice-text-picker">
                      <span>
                        {mainPick.choice.recommendation.prompt}
                      </span>
                      <input
                        type="text"
                        value={selection.prepRecommendation ?? ""}
                        placeholder={
                          mainPick.choice.recommendation.placeholder
                        }
                        onChange={(event) => {
                          const prepRecommendation =
                            event.currentTarget.value;
                          setSelection((current) => ({
                            ...current,
                            prepRecommendation: prepRecommendation || null,
                          }));
                        }}
                      />
                    </label>
                  )}

                {mainPick.choice?.type === "text" && (
                  <label className="choice-picker choice-text-picker">
                    <span>{mainPick.choice.prompt}</span>
                    <input
                      type="text"
                      value={selection.prepChoice ?? ""}
                      placeholder={mainPick.choice.placeholder}
                      onChange={(event) => {
                        const prepChoice = event.currentTarget.value;
                        setSelection((current) => ({
                          ...current,
                          prepChoice: prepChoice || null,
                        }));
                      }}
                    />
                  </label>
                )}

                {mainPick.helper?.type === "countdown-timer" && (
                  <FiveMinuteTimer
                    durationSeconds={mainPick.helper.durationSeconds}
                  />
                )}

                {mainPick.prompts && (
                  <div className="prompt-card">
                    <p className="prep-label">IF WE NEED A LITTLE NUDGE</p>
                    <ol>
                      {mainPick.prompts.map((prompt) => (
                        <li key={prompt}>{prompt}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {backupPick && (
                  <p className="prep-backup-note">
                    <Bookmark size={14} />
                    Your backup is <strong>{backupPick.title}</strong>
                  </p>
                )}
              </div>

              <button
                className="button button-terracotta prep-continue"
                onClick={() => setScreen("receipt")}
                disabled={isChoiceMissing(mainPick, selection)}
                type="button"
              >
                Make it official
                <ArrowRight size={17} />
              </button>
              {isChoiceMissing(mainPick, selection) && (
                <p className="choice-required">
                  Choose one to add it to your ticket.
                </p>
              )}
              <p className="prep-reassurance">
                You can still change your mind. Probably.
              </p>
                </>
              )}
            </motion.section>
          )}

          {visibleScreen === "receipt" && mainPick && (
            <motion.section
              className="receipt-screen"
              key="receipt"
              {...screenMotion}
              aria-labelledby="receipt-title"
            >
              <button
                className="text-link back-link"
                onClick={() => setScreen("prep")}
                type="button"
              >
                <ArrowLeft size={15} />
                Back to the prep card
              </button>

              <div className="receipt-heading">
                <p className="eyebrow">SEALED WITH A YES</p>
                <h1 id="receipt-title">
                  Your little <em>ticket.</em>
                </h1>
                <p>One Friday, one plan, and my favorite person.</p>
              </div>

              <DateTicket
                mainPick={mainPick}
                backupPick={backupPick}
                selectedChoice={selectedChoice}
              />

              <button
                className="button button-terracotta copy-button"
                onClick={copySummary}
                type="button"
              >
                {copied ? <Check size={17} /> : <Copy size={17} />}
                {copied ? "Copied!" : "Copy RSVP Summary"}
              </button>
              <p className="copy-hint">
                Paste it straight into our chat. I&apos;ll be right there.
              </p>

              <button
                className="text-link change-pick-link"
                onClick={startOver}
                type="button"
              >
                Change your pick
              </button>
            </motion.section>
          )}
        </AnimatePresence>

        <div className="notice-region" aria-live="polite" aria-atomic="true">
          {(notice || persistedNotice) && (
            <div className="notice-message">
              <span>{notice || persistedNotice}</span>
              <button
                onClick={() => setNotice("")}
                type="button"
                aria-label="Dismiss message"
              >
                ×
              </button>
            </div>
          )}
        </div>
      </div>

      <footer className="site-footer">
        <span>FRIDAY, AT OUR OWN PACE</span>
        <span>MADE WITH <Heart size={11} fill="currentColor" /> IN MIND</span>
      </footer>
    </main>
  );
}
