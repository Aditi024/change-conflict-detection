import { LightningElement, track } from "lwc";
import {
  TURNS,
  PREFILL_QUERY_1,
  PREFILL_QUERY_2,
  SKILL_SENTENCE_SUFFIX
} from "c/demoScript";

const SCREEN = { CONSOLE: "console", ASK_HOME: "askHome", CONVERSATION: "conversation" };
const STAGE = {
  IDLE: "idle",
  PLAYING: "playing",
  AWAIT_SEND_Q2: "awaitSendQ2",
  AWAIT_SLASH: "awaitSlash",
  AWAIT_SKILL_PICK: "awaitSkillPick",
  AWAIT_SEND_ROLLBACK: "awaitSendRollback",
  DONE: "done"
};

// Reveal timing (ms)
const T_INTRO = 400;
const T_THINK_STEP = 850;
// Each search row first shows sparks, then the count resolves after this delay.
const T_COUNT_DELAY = 550;
const T_THINK_TO_RESPONSE = 800;
// How long the animated three-star spark lingers before the response renders.
const T_SPARK = 1300;
const T_SECTION = 450;
const T_AFTER_SECTIONS = 400;
// The delegating-row sparks linger after the response starts, then fade out.
const T_SPARK_LINGER = 550;
const T_SPARK_FADE = 650;
// A single handoff line updates in place; each state dwells this long so the
// user can read it before it changes.
const T_HANDOFF_LINE = 2100;

export default class ItsmCoworkerDemo extends LightningElement {
  @track screen = SCREEN.CONSOLE;
  @track askHomeValue = "";
  @track heading = "";
  @track askTabTitle = "Home";
  @track turns = [];
  @track followUp = { visible: false };
  @track coworkerOpened = false;

  lastAskScreen = SCREEN.ASK_HOME;
  stage = STAGE.IDLE;
  _completed = [];
  _activeConfig = null;
  _progress = null;
  _timers = [];

  disconnectedCallback() {
    this._clearTimers();
  }

  /* ---------------- Header / nav derived state ---------------- */
  get isConsole() {
    return this.screen === SCREEN.CONSOLE;
  }
  get isAskHome() {
    return this.screen === SCREEN.ASK_HOME;
  }
  get isConversation() {
    return this.screen === SCREEN.CONVERSATION;
  }
  get showAskTab() {
    return this.coworkerOpened;
  }
  get activeTab() {
    return this.isConsole ? "case" : "ask";
  }
  get showAsk() {
    return true;
  }
  get searchPlaceholder() {
    return this.isConsole ? "Search..." : "Search or ask anything...";
  }
  get showRestart() {
    return !this.isConsole;
  }

  /* ---------------- Open Coworker (adds the *Ask console tab) ---------------- */
  handleAsk() {
    if (!this.coworkerOpened) {
      this.coworkerOpened = true;
      this.askTabTitle = "Home";
      this.askHomeValue = "";
      this.lastAskScreen = SCREEN.ASK_HOME;
    }
    this.screen = this.lastAskScreen;
  }

  /* ---------------- Console tab switching ---------------- */
  handleSelectCase() {
    this.screen = SCREEN.CONSOLE;
  }

  handleSelectAsk() {
    if (this.coworkerOpened) {
      this.screen = this.lastAskScreen;
    }
  }

  /* ---------------- Close the Ask tab / conversation ---------------- */
  handleCloseAsk() {
    this._clearTimers();
    this._completed = [];
    this._activeConfig = null;
    this._progress = null;
    this.turns = [];
    this.followUp = { visible: false };
    this.stage = STAGE.IDLE;
    this.heading = "";
    this.askTabTitle = "Home";
    this.askHomeValue = "";
    this.coworkerOpened = false;
    this.lastAskScreen = SCREEN.ASK_HOME;
    this.screen = SCREEN.CONSOLE;
  }

  /* ---------------- Ask Home interactions ---------------- */
  handleAskHomePrefill() {
    this.askHomeValue = PREFILL_QUERY_1;
  }

  handleAskHomeSend() {
    if (!this.askHomeValue) {
      return;
    }
    this.screen = SCREEN.CONVERSATION;
    this.lastAskScreen = SCREEN.CONVERSATION;
    this._completed = [];
    this.turns = [];
    this.playTurn(0);
  }

  /* ---------------- Conversation composer interactions ---------------- */
  handleComposerClick() {
    if (this.stage === STAGE.AWAIT_SEND_Q2) {
      if (!this.followUp.value) {
        this._setFollowUp({
          visible: true,
          value: this._pendingPrefill || PREFILL_QUERY_2,
          chip: null,
          suffix: "",
          placeholder: "Ask a follow-up question...",
          paletteOpen: false
        });
      }
      return;
    }
    if (this.stage === STAGE.AWAIT_SLASH) {
      this.stage = STAGE.AWAIT_SKILL_PICK;
      this._setFollowUp({
        visible: true,
        value: "",
        chip: null,
        suffix: "",
        placeholder: "Ask follow-up question...",
        paletteOpen: true
      });
    }
  }

  // The skill icon in the composer opens/closes the skill palette at any time.
  handleBoltClick(evt) {
    if (evt) {
      evt.stopPropagation();
    }
    if (this.followUp.paletteOpen) {
      this.stage = this._stageBeforePalette || this.stage;
      this._setFollowUp({ ...this.followUp, paletteOpen: false });
      return;
    }
    this._stageBeforePalette = this.stage;
    this.stage = STAGE.AWAIT_SKILL_PICK;
    this._setFollowUp({ ...this.followUp, paletteOpen: true });
  }

  handleSkillSelect(evt) {
    if (this.stage !== STAGE.AWAIT_SKILL_PICK) {
      return;
    }
    const { chipLabel } = evt.detail;
    this.stage = STAGE.AWAIT_SEND_ROLLBACK;
    this._setFollowUp({
      visible: true,
      value: "Please ",
      chip: chipLabel,
      suffix: ` ${SKILL_SENTENCE_SUFFIX}`,
      placeholder: "Ask follow-up question...",
      paletteOpen: false
    });
  }

  handleConversationSend() {
    if (this.stage === STAGE.AWAIT_SEND_Q2) {
      // First arrow press fills the follow-up; second arrow press runs the flow.
      if (!this.followUp.value) {
        this._setFollowUp({
          visible: true,
          value: this._pendingPrefill || PREFILL_QUERY_2,
          chip: null,
          suffix: "",
          placeholder: "Ask a follow-up question...",
          paletteOpen: false
        });
        return;
      }
      this.playTurn(1);
    } else if (this.stage === STAGE.AWAIT_SEND_ROLLBACK) {
      this.playTurn(2);
    }
  }

  /* ---------------- Turn playback (scripted streaming) ---------------- */
  playTurn(index) {
    const config = TURNS[index];
    this._activeConfig = config;
    this._activeIndex = index;
    this._progress = {
      introShown: false,
      thinkingCount: 0,
      thinkingResolved: 0,
      handoffSparkShown: false,
      handoffShown: false,
      handoffText: "",
      handoffSparksFading: false,
      handoffSparksHidden: false,
      responseShown: false,
      cardShown: false,
      sectionCount: 0,
      quickShown: false,
      feedbackShown: false
    };
    this.stage = STAGE.PLAYING;
    this.heading = config.tabTitle;
    this.askTabTitle = config.tabTitle;
    // Keep the composer mounted while the turn streams (never unmount it),
    // just clear it and make it non-interactive during playback.
    this._setFollowUp({
      visible: true,
      value: "",
      chip: null,
      suffix: "",
      placeholder: "Ask follow-up question...",
      paletteOpen: false
    });
    this._sync();

    let t = T_INTRO;
    this._schedule(t, () => {
      this._progress.introShown = true;
      this._sync();
    });

    config.thinking.forEach((step, i) => {
      t += T_THINK_STEP;
      const revealAt = t;
      // The row appears first with sparks on the far right...
      this._schedule(revealAt, () => {
        this._progress.thinkingCount = i + 1;
        this._sync();
      });
      // ...then, a brief moment later, the "# sources/results" resolves.
      // A privileged step, however, keeps its sparks and never shows a count —
      // the handoff agent below carries out the actual work.
      const holdSpark = step.privileged && config.handoff;
      if (!holdSpark) {
        this._schedule(revealAt + T_COUNT_DELAY, () => {
          this._progress.thinkingResolved = i + 1;
          this._sync();
        });
      }
    });

    // Handoff: a transition spark shows first, then a single line appears (and
    // the spark vanishes) and updates in place through the delegating sequence
    // before the response streams.
    if (config.handoff) {
      const lines = config.handoffLines || [];
      t += T_THINK_STEP;
      this._schedule(t, () => {
        this._progress.handoffSparkShown = true;
        this._sync();
      });
      t += T_SPARK;
      this._schedule(t, () => {
        this._progress.handoffShown = true;
        this._progress.handoffText = lines[0] || "";
        this._sync();
      });
      for (let i = 1; i < lines.length; i++) {
        t += T_HANDOFF_LINE;
        const text = lines[i];
        this._schedule(t, () => {
          this._progress.handoffText = text;
          this._sync();
        });
      }
    }

    t += T_THINK_TO_RESPONSE;
    this._schedule(t, () => {
      this._progress.responseShown = true;
      this._sync();
    });

    // Let the delegating-row sparks linger, then fade out for a natural feel.
    if (config.handoff) {
      this._schedule(t + T_SPARK_LINGER, () => {
        this._progress.handoffSparksFading = true;
        this._sync();
      });
      this._schedule(t + T_SPARK_LINGER + T_SPARK_FADE, () => {
        this._progress.handoffSparksHidden = true;
        this._sync();
      });
    }

    // The animated three-star spark shows alone; once it finishes the record
    // card appears (the spark disappears) and only then does the response stream.
    t += T_SPARK;
    if (config.recordCard) {
      this._schedule(t, () => {
        this._progress.cardShown = true;
        this._sync();
      });
    }

    config.sections.forEach((section, j) => {
      t += T_SECTION;
      this._schedule(t, () => {
        this._progress.sectionCount = j + 1;
        this._sync();
      });
    });

    t += T_AFTER_SECTIONS;
    this._schedule(t, () => {
      this._progress.quickShown = true;
      if (config.showFeedback) {
        this._progress.feedbackShown = true;
      }
      this._sync();
      this._finishTurn(index);
    });
  }

  _finishTurn(index) {
    // Freeze the active turn into the completed list.
    this._completed = [...this._completed, this._buildActiveVm()];
    this._activeConfig = null;
    this._progress = null;
    this.turns = [...this._completed];

    const config = TURNS[index];
    if (index === 0) {
      this.stage = STAGE.AWAIT_SEND_Q2;
      this._pendingPrefill = config.followUpPrefill || PREFILL_QUERY_2;
      this._setFollowUp({
        visible: true,
        value: "",
        chip: null,
        suffix: "",
        placeholder: "Ask a follow-up question...",
        paletteOpen: false
      });
    } else if (index === 1) {
      this.stage = STAGE.AWAIT_SLASH;
      this._setFollowUp({
        visible: true,
        value: "",
        chip: null,
        suffix: "",
        placeholder: "Type / for skills, or follow up...",
        paletteOpen: false
      });
    } else {
      this.stage = STAGE.DONE;
      this._setFollowUp({
        visible: true,
        value: "",
        chip: null,
        suffix: "",
        placeholder: "Ask follow-up question...",
        paletteOpen: false
      });
    }
  }

  /* ---------------- View-model helpers ---------------- */
  _buildActiveVm() {
    const c = this._activeConfig;
    const p = this._progress;
    const hasChip = !!c.userChip;
    return {
      id: c.id,
      hasChip,
      user: hasChip
        ? { prefix: c.userMessagePrefix, chip: c.userChip, suffix: c.userMessageSuffix }
        : { message: c.userMessage },
      showIntro: p.introShown,
      intro: c.intro,
      showThinking: p.thinkingCount === 0 && !p.responseShown,
      thinking: c.thinking
        .slice(0, p.thinkingCount)
        .map((s, i) => {
          const isPriv = !!s.privileged;
          const showCount = i < p.thinkingResolved && !isPriv;
          // The privileged row keeps sparks (never a count) and fades/vanishes
          // in sync with the handoff row sparks, so both disappear together.
          const hideSpark = isPriv && p.handoffSparksHidden;
          const fadeSpark = isPriv && p.handoffSparksFading;
          return {
            id: s.id,
            text: s.text,
            count: s.count,
            unit: c.thinkingUnit,
            skill: isPriv,
            showCount,
            hideSpark,
            fadeSpark
          };
        }),
      showHandoffSpark: p.handoffSparkShown && !p.handoffShown,
      showHandoff: p.handoffShown,
      handoffText: p.handoffText,
      showHandoffRowSparks: p.handoffShown && !p.handoffSparksHidden,
      fadeHandoffRowSparks: p.handoffSparksFading,
      showResponse: p.responseShown,
      recordCard: p.cardShown ? c.recordCard || null : null,
      showResponseSpark:
        p.responseShown && p.sectionCount === 0 && !(c.recordCard && p.cardShown),
      sections: c.sections.slice(0, p.sectionCount),
      showQuickActions: p.quickShown && !!(c.quickActions && c.quickActions.length),
      quickActionsTitle: c.quickActionsTitle,
      quickActions: c.quickActions,
      showFeedback: p.feedbackShown
    };
  }

  _sync() {
    if (this._activeConfig) {
      this.turns = [...this._completed, this._buildActiveVm()];
    } else {
      this.turns = [...this._completed];
    }
  }

  _setFollowUp(fu) {
    this.followUp = { ...fu, hasValue: !!fu.value };
  }

  /* ---------------- Timers ---------------- */
  _schedule(delay, fn) {
    const id = setTimeout(() => fn(), delay);
    this._timers.push(id);
  }
  _clearTimers() {
    this._timers.forEach((id) => clearTimeout(id));
    this._timers = [];
  }

  /* ---------------- Restart ---------------- */
  handleRestart() {
    this._clearTimers();
    this._completed = [];
    this._activeConfig = null;
    this._progress = null;
    this.turns = [];
    this.followUp = { visible: false };
    this.stage = STAGE.IDLE;
    this.heading = "";
    this.askTabTitle = "Home";
    this.askHomeValue = "";
    this.coworkerOpened = false;
    this.lastAskScreen = SCREEN.ASK_HOME;
    this.screen = SCREEN.CONSOLE;
  }
}
