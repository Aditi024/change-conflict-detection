import { LightningElement, api, track } from 'lwc';
import { associateImpact, queueNotify, linkCase, markDraftReady, sendBroadcast } from 'data/demo';
import { itsmTurns, csrTurns } from './fiberTurns';

const T_INTRO = 400;
const T_THINK_STEP = 850;
const T_COUNT_DELAY = 550;
const T_THINK_TO_RESPONSE = 800;
const T_SPARK = 1300;
const T_SECTION = 450;
const T_AFTER_SECTIONS = 400;
const T_SPARK_LINGER = 550;
const T_SPARK_FADE = 650;
const T_HANDOFF_LINE = 2100;

export default class AskWorkspace extends LightningElement {
    static renderMode = 'light';

    @api firstName = 'there';
    @api persona = 'itsm';
    @api placeholder = '';
    @api prefill = '';
    @api query = '';

    _screen = 'home';
    @api
    get screen() {
        return this._screen;
    }
    set screen(value) {
        const next = value || 'home';
        const wasHome = this._screen !== 'conversation';
        this._screen = next;
        if (next === 'conversation' && wasHome) {
            Promise.resolve().then(() => this._startConversation());
        }
        if (next !== 'conversation') {
            this._resetPlayback();
        }
    }

    @track askHomeValue = '';
    @track heading = '';
    @track turns = [];
    @track followUp = { visible: false };

    stage = 'idle';
    _completed = [];
    _activeConfig = null;
    _progress = null;
    _timers = [];
    _started = false;

    disconnectedCallback() {
        this._clearTimers();
    }

    get isHome() {
        return this._screen !== 'conversation';
    }

    get _configs() {
        return this.persona === 'csr' ? csrTurns() : itsmTurns();
    }

    handleAskHomePrefill() {
        this.askHomeValue = this.prefill || this.askHomeValue;
    }

    handleAskHomeSend() {
        if (!this.askHomeValue) {
            this.askHomeValue = this.prefill;
        }
        if (!this.askHomeValue) return;
        this.dispatchEvent(
            new CustomEvent('homesend', {
                detail: { value: this.askHomeValue },
                bubbles: true,
                composed: true,
            })
        );
    }

    handleComposerClick() {
        if (this.stage === 'awaitSlash') {
            this.stage = 'awaitSkillPick';
            this._setFollowUp({
                visible: true,
                value: '',
                chip: null,
                suffix: '',
                placeholder: 'Ask follow-up question...',
                paletteOpen: true,
            });
        }
    }

    handleBoltClick(event) {
        if (event) event.stopPropagation();
        if (this.followUp.paletteOpen) {
            this._setFollowUp({ ...this.followUp, paletteOpen: false });
            return;
        }
        this._setFollowUp({ ...this.followUp, paletteOpen: true });
    }

    handleSkillSelect() {
        this._setFollowUp({ ...this.followUp, paletteOpen: false });
    }

    handleConversationSend() {
        /* Follow-up send is decorative; the talk track advances via quick actions. */
    }

    handleAction(event) {
        const link = event.detail?.link;
        if (this.stage === 'playing') return;
        const nextIndex = this._configs.findIndex((config) => config.userMessage === link);
        if (nextIndex < 1 || this._completed.length !== nextIndex) return;

        if (link === 'Do it') {
            associateImpact();
            queueNotify();
        } else if (link === 'Add to Case') {
            linkCase();
        } else if (link === 'Draft with AI') {
            markDraftReady();
        } else if (link === 'Send broadcast') {
            markDraftReady();
            sendBroadcast();
        }

        this._completed = this._completed.map((turn) => ({
            ...turn,
            showQuickActions: false,
        }));
        this.playTurn(nextIndex);
    }

    _startConversation() {
        if (this._started) return;
        this._started = true;
        this._completed = [];
        this.turns = [];
        this.playTurn(0);
    }

    _resetPlayback() {
        this._clearTimers();
        this._completed = [];
        this._activeConfig = null;
        this._progress = null;
        this.turns = [];
        this.followUp = { visible: false };
        this.stage = 'idle';
        this.heading = '';
        this.askHomeValue = '';
        this._started = false;
    }

    playTurn(index) {
        const configs = this._configs;
        const config = configs[index];
        if (!config) return;
        const userMessage =
            index === 0
                ? this.query || this.askHomeValue || config.userMessage
                : config.userMessage;
        this._activeConfig = { ...config, userMessage };
        this._progress = {
            introShown: false,
            thinkingCount: 0,
            thinkingResolved: 0,
            handoffSparkShown: false,
            handoffShown: false,
            handoffText: '',
            handoffSparksFading: false,
            handoffSparksHidden: false,
            responseShown: false,
            cardShown: false,
            sectionCount: 0,
            quickShown: false,
            feedbackShown: false,
        };
        this.stage = 'playing';
        this.heading = config.tabTitle;
        this._setFollowUp({
            visible: true,
            value: '',
            chip: null,
            suffix: '',
            placeholder: 'Ask follow-up question...',
            paletteOpen: false,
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
            this._schedule(revealAt, () => {
                this._progress.thinkingCount = i + 1;
                this._sync();
            });
            const holdSpark = step.privileged && config.handoff;
            if (!holdSpark) {
                this._schedule(revealAt + T_COUNT_DELAY, () => {
                    this._progress.thinkingResolved = i + 1;
                    this._sync();
                });
            }
        });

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
                this._progress.handoffText = lines[0] || '';
                this._sync();
            });
            for (let i = 1; i < lines.length; i += 1) {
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
            this._finishTurn();
        });
    }

    _finishTurn() {
        this._completed = [...this._completed, this._buildActiveVm()];
        this._activeConfig = null;
        this._progress = null;
        this.turns = [...this._completed];
        this.stage = 'done';
        this._setFollowUp({
            visible: true,
            value: '',
            chip: null,
            suffix: '',
            placeholder: 'Ask a follow-up question...',
            paletteOpen: false,
        });
    }

    _buildActiveVm() {
        const c = this._activeConfig;
        const p = this._progress;
        const hasChip = Boolean(c.userChip);
        return {
            id: c.id,
            hasChip,
            user: hasChip
                ? { prefix: c.userMessagePrefix, chip: c.userChip, suffix: c.userMessageSuffix }
                : { message: c.userMessage },
            showIntro: p.introShown,
            intro: c.intro,
            showThinking: p.thinkingCount === 0 && !p.responseShown,
            thinking: c.thinking.slice(0, p.thinkingCount).map((s, i) => {
                const isPriv = Boolean(s.privileged);
                const showCount = i < p.thinkingResolved && !isPriv;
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
                    fadeSpark,
                };
            }),
            showHandoffSpark: p.handoffSparkShown && !p.handoffShown,
            showHandoff: p.handoffShown,
            handoffText: p.handoffText,
            showHandoffRowSparks: p.handoffShown && !p.handoffSparksHidden,
            fadeHandoffRowSparks: p.handoffSparksFading,
            showResponse: p.responseShown,
            recordCard: p.cardShown ? c.recordCard || null : null,
            showResponseSpark: p.responseShown && p.sectionCount === 0 && !(c.recordCard && p.cardShown),
            sections: c.sections.slice(0, p.sectionCount),
            showQuickActions: p.quickShown && Boolean(c.quickActions && c.quickActions.length),
            quickActionsTitle: c.quickActionsTitle,
            quickActions: c.quickActions,
            showFeedback: p.feedbackShown,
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
        this.followUp = { ...fu, hasValue: Boolean(fu.value) };
    }

    _schedule(delay, fn) {
        const id = setTimeout(() => fn(), delay);
        this._timers.push(id);
    }

    _clearTimers() {
        this._timers.forEach((id) => clearTimeout(id));
        this._timers = [];
    }
}
