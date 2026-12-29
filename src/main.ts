import { loadState, registerAutoSave, saveState } from './storage';
import { StorybookAudio } from './audio';
import { PuzzleCanvas } from './canvasRenderer';
import { CelebrationOverlay } from './celebrationFx';
import { ColoringController, STORYBOOK_PALETTE } from './coloringMode';
import {
  CreateEditorController,
  MAX_CREATE_DOTS,
  MIN_CREATE_DOTS,
} from './createMode';
import {
  CUSTOM_BOOK_THEMES,
  buildPuzzleFromCustomRecord,
  createCustomPuzzleId,
  escapeHtml,
  loadCustomRecordsAsync,
  loadCustomRecordsSync,
  saveCustomRecords,
} from './customPuzzles';
import {
  getFxColorOption,
  getFxMarkOption,
  isValidFxColorTheme,
  isValidFxMark,
} from './fxStyle';
import { getDotLabel, getModeFullLabel, getModeRangeText, pickRandomMode } from './numbering';
import { buildPrintWorksheetSvg, triggerPuzzlePrint } from './printSheet';
import { CATEGORIES, DIFFICULTY_META, PUZZLES } from './puzzles';
import { getStrokes } from './puzzles/helpers';
import type {
  CustomPuzzleRecord,
  FxColorTheme,
  FxMarkStyle,
  GameHandle,
  GameStateSnapshot,
  ModePreference,
  NumberingMode,
  PuzzleCategory,
  PuzzleDef,
  PuzzleDifficulty,
  SaveData,
  ScreenName,
} from './types';

const SAVE_KEY = 'tentsunagi_save_v1';
const FX_LOCAL_STORAGE_KEY = 'tentsunagi_fx_style_v1';
const DEFAULT_FX_MARK: FxMarkStyle = 'star';
const DEFAULT_FX_COLOR_THEME: FxColorTheme = 'rainbow';
const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedIds: [],
  modePreference: 'numbers',
  lastPuzzleId: PUZZLES[0].id,
  fxMark: DEFAULT_FX_MARK,
  fxColorTheme: DEFAULT_FX_COLOR_THEME,
};

class DotToDotGame {
  private audio = new StorybookAudio();
  private saveData: SaveData = { ...DEFAULT_SAVE, completedIds: [] };
  private customRecords: CustomPuzzleRecord[] = [];
  private customPuzzles: PuzzleDef[] = [];
  private screen: ScreenName = 'title';
  private createReturnScreen: ScreenName = 'title';
  private pendingDeleteId: string | null = null;
  private currentPuzzle: PuzzleDef = PUZZLES[0];
  private activeMode: NumberingMode = 'numbers';
  private fxMark: FxMarkStyle = DEFAULT_FX_MARK;
  private fxColorTheme: FxColorTheme = DEFAULT_FX_COLOR_THEME;
  private paused = false;
  private userHasInteracted = false;

  // Bookshelf filters
  private filterCategory: PuzzleCategory | 'all' = 'all';
  private filterDifficulty: PuzzleDifficulty | 'all' = 'all';

  // Quick Print Picker modal state
  private printModalOpen = false;
  private printModalPuzzle: PuzzleDef = PUZZLES[0];
  private printModalCategory: PuzzleCategory | 'all' = 'all';

  // FX Style Picker modal state
  private fxModalOpen = false;

  private puzzleCanvas: PuzzleCanvas;
  private createEditor: CreateEditorController;
  private celebrationFx: CelebrationOverlay;
  private coloring: ColoringController;
  private bgStarsLayer: HTMLElement | null;

  // DOM references
  private screenTitle = document.getElementById('screen-title') as HTMLElement;
  private screenBookshelf = document.getElementById('screen-bookshelf') as HTMLElement;
  private screenPlaying = document.getElementById('screen-playing') as HTMLElement;
  private screenCreate = document.getElementById('screen-create') as HTMLElement;
  private storybookPage = document.getElementById('storybook-page') as HTMLElement;
  private pageFlipOverlay = document.getElementById('page-flip-overlay') as HTMLElement;
  private screenTransitionVeil = document.getElementById('screen-transition-veil') as HTMLElement | null;
  private celebrationCanvasEl = document.getElementById('celebration-canvas') as HTMLCanvasElement;
  private svgLayer = document.getElementById('puzzle-svg-layer') as unknown as SVGSVGElement;
  private canvasEl = document.getElementById('puzzle-canvas') as HTMLCanvasElement;
  private createCanvasEl = document.getElementById('create-canvas') as HTMLCanvasElement;
  private printSheet = document.getElementById('print-sheet') as HTMLElement;
  private printModal = document.getElementById('print-modal') as HTMLElement;
  private fxModal = document.getElementById('fx-modal') as HTMLElement | null;
  private fxModalCard = document.querySelector('#fx-modal .fx-modal-card') as HTMLElement | null;
  private printPreviewBox = document.getElementById('print-preview-box') as HTMLElement;
  private printPreviewName = document.getElementById('print-preview-name') as HTMLElement;
  private printPreviewMeta = document.getElementById('print-preview-meta') as HTMLElement;
  private printCatSelect = document.getElementById('print-cat-select') as HTMLSelectElement;
  private printPuzzleList = document.getElementById('print-puzzle-list') as HTMLElement;

  private titleProgressBadge = document.getElementById('title-progress-badge') as HTMLElement | null;
  private titleDiffGrid = document.getElementById('title-diff-entrances') as HTMLElement | null;
  private titleThemeGrid = document.getElementById('title-theme-entrances') as HTMLElement | null;
  private shelfScroll = document.querySelector('#screen-bookshelf .bookshelf-scroll') as HTMLElement | null;
  private shelfGrid = document.getElementById('bookshelf-grid') as HTMLElement;
  private shelfProgress = document.getElementById('shelf-progress') as HTMLElement;
  private tabCustomBooks = document.getElementById('tab-custom-books') as HTMLButtonElement | null;
  private filterCountEl = document.getElementById('filter-count') as HTMLElement;
  private puzzleTitleEl = document.getElementById('puzzle-title') as HTMLElement;
  private puzzleProgressEl = document.getElementById('puzzle-progress') as HTMLElement;
  private hintPill = document.getElementById('hint-pill') as HTMLElement;
  private completeBanner = document.getElementById('complete-banner') as HTMLElement;
  private completeTitle = document.getElementById('complete-title') as HTMLElement;
  private coloringToolbar = document.getElementById('coloring-toolbar') as HTMLElement;
  private coloringPaletteEl = document.getElementById('coloring-palette') as HTMLElement;
  private coloringActiveDot = document.getElementById('coloring-active-dot') as HTMLElement;
  private coloringActiveName = document.getElementById('coloring-active-name') as HTMLElement;
  private btnColorUndo = document.getElementById('btn-color-undo') as HTMLButtonElement;
  private btnColorReset = document.getElementById('btn-color-reset') as HTMLButtonElement;

  // Create Mode DOM references
  private createStatusBadge = document.getElementById('create-status-badge') as HTMLElement;
  private createHintPill = document.getElementById('create-hint-pill') as HTMLElement;
  private createTitleInput = document.getElementById('create-title-input') as HTMLInputElement;
  private btnCreateToolTap = document.getElementById('btn-create-tool-tap') as HTMLButtonElement;
  private btnCreateToolDraw = document.getElementById('btn-create-tool-draw') as HTMLButtonElement;
  private btnCreateNextStroke = document.getElementById('btn-create-next-stroke') as HTMLButtonElement;
  private btnCreateCloseLoop = document.getElementById('btn-create-close-loop') as HTMLButtonElement;
  private createThemeRow = document.getElementById('create-theme-row') as HTMLElement;
  private btnCreateUndo = document.getElementById('btn-create-undo') as HTMLButtonElement;
  private btnCreateClear = document.getElementById('btn-create-clear') as HTMLButtonElement;
  private btnCreateSave = document.getElementById('btn-create-save') as HTMLButtonElement;

  private isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  private lastRafTime = 0;
  private pageTurnTimeout: number | null = null;
  private screenVeilTimeout: number | null = null;

  constructor() {
    this.bgStarsLayer = document.getElementById('bg-stars-layer');
    this.initBgStars();

    this.customRecords = loadCustomRecordsSync();
    this.rebuildCustomPuzzles();

    this.celebrationFx = new CelebrationOverlay(this.celebrationCanvasEl);

    this.coloring = new ColoringController(this.svgLayer, {
      onPaint: (colorIndex) => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPaintDab(colorIndex);
        this.syncGameHandle();
      },
      onHistoryChange: (canUndo, hasEdits) => {
        this.btnColorUndo.disabled = !canUndo;
        this.btnColorReset.disabled = !hasEdits;
        this.syncGameHandle();
      },
    });
    this.initColoringPalette();

    this.puzzleCanvas = new PuzzleCanvas(
      this.canvasEl,
      this.currentPuzzle,
      this.activeMode,
      {
        onFirstInteraction: () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
        },
        onConnect: (connectedIdx, total) => {
          this.audio.playConnect(connectedIdx, total);
          this.updatePuzzleHud();
          this.syncGameHandle();
        },
        onWrongTap: () => {
          this.audio.playWrong();
        },
        onComplete: () => {
          this.handlePuzzleComplete();
        },
      },
    );

    this.createEditor = new CreateEditorController(this.createCanvasEl, {
      onFirstInteraction: () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
      },
      onDotAdded: (totalDots) => {
        this.audio.playConnect(totalDots - 1, Math.max(totalDots, 12));
      },
      onStrokeComplete: () => {
        this.audio.playClick();
      },
      onStateChange: () => {
        this.updateCreateUi();
        this.syncGameHandle();
      },
      onFeedback: (msg) => {
        if (this.createHintPill) {
          this.createHintPill.textContent = msg;
        }
      },
    });
    this.initCreateThemeSwatches();

    this.loadLocalFxStyle();
    this.applyFxStyleToRenderers();

    this.bindUi();
    this.registerWindowGame();
    this.resolveActiveMode();
    this.createEditor.setNumberingMode(this.activeMode);
    this.updateModeButtons();
    this.updateFxStyleUi();
    this.updateMuteButtons();
    this.updateCreateUi();
    this.updateTitleProgress();
    this.renderTitleEntrances();
    this.renderBookshelf();
    this.loadPuzzleIntoStage(this.currentPuzzle, false);
    this.handleResize();
    this.syncGameHandle();
    window.addEventListener('resize', () => this.handleResize());

    this.lastRafTime = performance.now();
    requestAnimationFrame((now) => this.loop(now));

    void this.bootstrap();
  }

  private rebuildCustomPuzzles(): void {
    this.customPuzzles = this.customRecords.map((rec) => buildPuzzleFromCustomRecord(rec));
  }

  private getAllPuzzles(): PuzzleDef[] {
    return [...this.customPuzzles, ...PUZZLES];
  }

  private async bootstrap(): Promise<void> {
    const [, loadedCustom] = await Promise.all([
      this.audio.init(),
      loadCustomRecordsAsync(),
      document.fonts?.ready.catch(() => undefined),
    ]);

    if (loadedCustom.length > 0 && this.customRecords.length === 0) {
      this.customRecords = loadedCustom;
      this.rebuildCustomPuzzles();
    } else if (loadedCustom.length > this.customRecords.length) {
      this.customRecords = loadedCustom;
      this.rebuildCustomPuzzles();
    }

    await this.loadPersistentSave();

    this.resolveActiveMode();
    this.createEditor.setNumberingMode(this.activeMode);
    this.applyFxStyleToRenderers();
    this.updateModeButtons();
    this.updateFxStyleUi();
    this.updateMuteButtons();
    this.updateCreateUi();
    this.updateTitleProgress();
    this.renderTitleEntrances();
    this.renderBookshelf();
    if (!this.userHasInteracted) {
      this.loadPuzzleIntoStage(this.currentPuzzle, false);
    }
    this.syncGameHandle();

    registerAutoSave(
      () => ({
        [SAVE_KEY]: this.saveData,
      }),
      { intervalMs: 12000 },
    );
  }

  private loadLocalFxStyle(): void {
    try {
      const raw = window.localStorage?.getItem(FX_LOCAL_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { mark?: unknown; colorTheme?: unknown };
      if (isValidFxMark(parsed?.mark)) {
        this.fxMark = parsed.mark;
      }
      if (isValidFxColorTheme(parsed?.colorTheme)) {
        this.fxColorTheme = parsed.colorTheme;
      }
      this.saveData.fxMark = this.fxMark;
      this.saveData.fxColorTheme = this.fxColorTheme;
    } catch {
      // Ignore storage access errors
    }
  }

  private saveLocalFxStyle(): void {
    try {
      window.localStorage?.setItem(
        FX_LOCAL_STORAGE_KEY,
        JSON.stringify({ mark: this.fxMark, colorTheme: this.fxColorTheme }),
      );
    } catch {
      // Ignore storage access errors
    }
  }

  private async loadPersistentSave(): Promise<void> {
    try {
      const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      const allPuzzles = this.getAllPuzzles();
      const validIds = new Set(allPuzzles.map((p) => p.id));
      const completed = Array.isArray(loaded?.completedIds)
        ? loaded.completedIds.filter((id) => typeof id === 'string' && validIds.has(id))
        : [];
      const modePref = this.isValidModePreference(loaded?.modePreference)
        ? loaded.modePreference
        : DEFAULT_SAVE.modePreference;
      const lastId =
        typeof loaded?.lastPuzzleId === 'string' && validIds.has(loaded.lastPuzzleId)
          ? loaded.lastPuzzleId
          : PUZZLES[0].id;

      // Prefer user's live selection if they already changed it; otherwise hydrate from save
      if (!this.userHasInteracted) {
        if (isValidFxMark(loaded?.fxMark)) {
          this.fxMark = loaded.fxMark;
        }
        if (isValidFxColorTheme(loaded?.fxColorTheme)) {
          this.fxColorTheme = loaded.fxColorTheme;
        }
      }

      this.saveData = {
        schemaVersion: 1,
        completedIds: Array.from(new Set(completed)),
        modePreference: modePref,
        lastPuzzleId: lastId,
        fxMark: this.fxMark,
        fxColorTheme: this.fxColorTheme,
      };

      if (!this.userHasInteracted) {
        const found = allPuzzles.find((p) => p.id === this.saveData.lastPuzzleId);
        if (found) {
          this.currentPuzzle = found;
        }
      }
    } catch {
      this.saveData = {
        ...DEFAULT_SAVE,
        completedIds: [],
        fxMark: this.fxMark,
        fxColorTheme: this.fxColorTheme,
      };
    }
  }

  private isValidModePreference(v: unknown): v is ModePreference {
    return v === 'numbers' || v === 'abc' || v === 'hiragana' || v === 'random';
  }

  private persistSave(): void {
    void saveState(SAVE_KEY, this.saveData).catch(() => undefined);
  }

  private updateTitleProgress(): void {
    if (!this.titleProgressBadge) return;
    const total = this.getAllPuzzles().length;
    this.titleProgressBadge.textContent = `★ ${this.saveData.completedIds.length} / ${total} さつ かんせい`;
  }

  private renderTitleEntrances(): void {
    const doneSet = new Set(this.saveData.completedIds);

    if (this.titleDiffGrid) {
      const diffs: { id: PuzzleDifficulty; stars: string }[] = [
        { id: 'easy', stars: '★' },
        { id: 'medium', stars: '★★' },
        { id: 'hard', stars: '★★★' },
      ];
      this.titleDiffGrid.innerHTML = '';
      const frag = document.createDocumentFragment();

      for (const { id, stars } of diffs) {
        const meta = DIFFICULTY_META[id];
        const matching = PUZZLES.filter((p) => p.difficulty === id);
        const doneCount = matching.filter((p) => doneSet.has(p.id)).length;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'diff-entrance-btn';
        btn.dataset.entranceDifficulty = id;
        btn.setAttribute('aria-label', `${meta.label}（${meta.range}）の絵本をえらぶ`);
        btn.innerHTML = `
          <span class="diff-entrance-main">
            <span class="diff-entrance-label">
              <span class="diff-entrance-stars" aria-hidden="true">${stars}</span>
              <span>${meta.label}</span>
            </span>
            <span class="diff-entrance-range">${meta.range}</span>
          </span>
          <span class="diff-entrance-count">${doneCount}/${matching.length} さつ</span>
        `;
        btn.addEventListener('click', () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playPageTurn();
          this.openBookshelfWithFilter({ category: 'all', difficulty: id });
        });
        frag.appendChild(btn);
      }

      this.titleDiffGrid.appendChild(frag);
    }

    if (this.titleThemeGrid) {
      this.titleThemeGrid.innerHTML = '';
      const frag = document.createDocumentFragment();

      for (const cat of CATEGORIES) {
        const matching = PUZZLES.filter((p) => p.category === cat.id);
        const doneCount = matching.filter((p) => doneSet.has(p.id)).length;
        const allDone = matching.length > 0 && doneCount === matching.length;
        const sample = matching[0];
        const coverSvg = sample
          ? sample.svgContent
              .replace(/\bid="([^"]+)"/g, `id="cover-${cat.id}-$1"`)
              .replace(/url\(#([^)]+)\)/g, `url(#cover-${cat.id}-$1)`)
          : '';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = allDone ? 'theme-book-card all-done' : 'theme-book-card';
        btn.dataset.entranceCategory = cat.id;
        btn.style.setProperty('--theme-color', cat.color);
        btn.setAttribute('aria-label', `${cat.label}の絵本をえらぶ（${matching.length}さつ）`);
        const titleHtml = cat.label.replace(/・/g, '・<wbr>');
        btn.innerHTML = `
          <span class="theme-book-cover-art" aria-hidden="true">
            <svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">${coverSvg}</svg>
            <span class="theme-book-icon">${cat.icon}</span>
          </span>
          <span class="theme-book-title">${titleHtml}</span>
          <span class="theme-book-count">${allDone ? '★ コンプ' : `${doneCount}/${matching.length} さつ`}</span>
        `;
        btn.addEventListener('click', () => {
          this.userHasInteracted = true;
          this.audio.unlockAndStartBgm();
          this.audio.playPageTurn();
          this.openBookshelfWithFilter({ category: cat.id, difficulty: 'all' });
        });
        frag.appendChild(btn);
      }

      this.titleThemeGrid.appendChild(frag);
    }
  }

  private openBookshelfWithFilter(opts?: {
    category?: PuzzleCategory | 'all';
    difficulty?: PuzzleDifficulty | 'all';
  }): void {
    if (opts?.category !== undefined) {
      this.filterCategory = opts.category;
    }
    if (opts?.difficulty !== undefined) {
      this.filterDifficulty = opts.difficulty;
    }
    this.updateFilterButtons();
    this.renderBookshelf();
    if (this.shelfScroll) {
      this.shelfScroll.scrollTop = 0;
    }
    this.showScreen('bookshelf');
  }

  private initBgStars(): void {
    if (!this.bgStarsLayer) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 36; i++) {
      const star = document.createElement('span');
      star.className = 'bg-star';
      const size = (2 + Math.random() * 3.4).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 82).toFixed(2)}%`;
      star.style.setProperty('--twinkle-dur', `${(2.4 + Math.random() * 3.0).toFixed(2)}s`);
      star.style.setProperty('--twinkle-delay', `${(-Math.random() * 4.0).toFixed(2)}s`);
      frag.appendChild(star);
    }
    this.bgStarsLayer.innerHTML = '';
    this.bgStarsLayer.appendChild(frag);
  }

  private handleResize(): void {
    this.puzzleCanvas.resize();
    this.createEditor.resize();
    this.celebrationFx.resize();
  }

  private bindUi(): void {
    // Title screen Start CTA
    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playPageFlipFlutter(3);
      this.openPuzzle(this.currentPuzzle.id, true);
    });

    // Title screen & Bookshelf Create Mode CTAs
    document.getElementById('btn-title-create')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      this.openCreateMode('title');
    });

    document.getElementById('btn-shelf-create')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      this.openCreateMode('bookshelf');
    });

    // Title screen Bookshelf shortcut (shows all books)
    document.getElementById('btn-title-shelf')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      this.openBookshelfWithFilter({ category: 'all', difficulty: 'all' });
    });

    // Title screen & Bookshelf header Print Picker buttons
    document.getElementById('btn-title-print')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openPrintModal('all');
    });

    document.getElementById('btn-shelf-print')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openPrintModal(this.filterCategory);
    });

    // Bookshelf back to title button
    document.getElementById('btn-shelf-home')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      this.showScreen('title');
    });

    // Quick Print Picker modal actions
    document.getElementById('btn-print-modal-close')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closePrintModal();
    });

    document.getElementById('btn-print-modal-cancel')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closePrintModal();
    });

    this.printModal?.addEventListener('click', (e) => {
      if (e.target === this.printModal) {
        this.audio.playClick();
        this.closePrintModal();
      }
    });

    this.printCatSelect?.addEventListener('change', () => {
      const val = this.printCatSelect.value as PuzzleCategory | 'all';
      this.printModalCategory = val || 'all';
      this.audio.playClick();
      this.renderPrintModalList();
    });

    document.getElementById('btn-print-random')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      const pool = this.getPrintModalPuzzles();
      if (pool.length === 0) return;
      const candidates =
        pool.length > 1 ? pool.filter((p) => p.id !== this.printModalPuzzle.id) : pool;
      this.printModalPuzzle = candidates[Math.floor(Math.random() * candidates.length)];
      this.renderPrintModalPreview();
      this.renderPrintModalList(true);
    });

    document.getElementById('btn-modal-print')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      triggerPuzzlePrint(this.printSheet, this.printModalPuzzle, this.activeMode);
    });

    // Bookshelf back button in puzzle screen
    document.getElementById('btn-back-shelf')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      this.renderBookshelf();
      this.showScreen('bookshelf');
    });

    // Kid-friendly Hint button
    document.getElementById('btn-hint')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.puzzleCanvas.pulseHint();
    });

    // Reset current puzzle
    document.getElementById('btn-reset')?.addEventListener('click', () => {
      this.closeFxModal();
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      this.loadPuzzleIntoStage(this.currentPuzzle, true);
    });

    // Print monochrome worksheet
    const handlePrint = () => {
      this.closeFxModal();
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      triggerPuzzlePrint(this.printSheet, this.currentPuzzle, this.activeMode);
    };
    document.getElementById('btn-print')?.addEventListener('click', handlePrint);
    document.getElementById('btn-complete-print')?.addEventListener('click', handlePrint);

    // Completion banner actions
    document.getElementById('btn-coloring')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.enterColoringMode();
    });

    document.getElementById('btn-next-puzzle')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPageFlipFlutter(3);
      const list = this.getFilteredPuzzles();
      const pool = list.length > 0 ? list : PUZZLES;
      const idx = pool.findIndex((p) => p.id === this.currentPuzzle.id);
      const next = pool[(idx + 1) % pool.length];
      this.openPuzzle(next.id, true);
    });

    document.getElementById('btn-replay')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      this.loadPuzzleIntoStage(this.currentPuzzle, true);
    });

    document.getElementById('btn-complete-shelf')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      this.renderBookshelf();
      this.showScreen('bookshelf');
    });

    // Coloring Mode toolbar actions
    this.btnColorUndo?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      if (this.coloring.undo()) {
        this.audio.playUndo();
      }
    });

    this.btnColorReset?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      if (this.coloring.resetColors()) {
        this.audio.playUndo();
      }
    });

    document.getElementById('btn-color-done')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.exitColoringMode(true);
    });

    // Bookshelf category filter chips
    document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.category as PuzzleCategory | 'all';
        this.filterCategory = cat || 'all';
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.updateFilterButtons();
        this.renderBookshelf();
      });
    });

    // Bookshelf difficulty filter chips
    document.querySelectorAll<HTMLButtonElement>('[data-difficulty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const diff = btn.dataset.difficulty as PuzzleDifficulty | 'all';
        this.filterDifficulty = diff || 'all';
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.updateFilterButtons();
        this.renderBookshelf();
      });
    });

    // Mode selection buttons across title, bookshelf, puzzle header, and print modal
    document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        if (!this.isValidModePreference(mode)) return;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.setModePreference(mode);
      });
    });

    // Audio mute toggle buttons
    document.querySelectorAll<HTMLButtonElement>('.btn-mute').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.toggleMute();
        this.updateMuteButtons();
        this.syncGameHandle();
      });
    });

    // Flying mark & color theme picker buttons
    document.querySelectorAll<HTMLButtonElement>('.btn-fx-picker').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.openFxModal();
      });
    });

    document.getElementById('btn-fx-modal-close')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closeFxModal();
    });

    document.getElementById('btn-fx-modal-done')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closeFxModal();
    });

    document.getElementById('btn-fx-preview')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.triggerFxPreviewBurst();
    });

    this.fxModal?.addEventListener('click', (e) => {
      if (e.target === this.fxModal) {
        this.audio.playClick();
        this.closeFxModal();
      }
    });

    document.querySelectorAll<HTMLButtonElement>('[data-fx-mark]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mark = btn.dataset.fxMark;
        if (!isValidFxMark(mark)) return;
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.setFxStyle(mark, this.fxColorTheme, true);
      });
    });

    document.querySelectorAll<HTMLButtonElement>('[data-fx-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.dataset.fxColor;
        if (!isValidFxColorTheme(theme)) return;
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.setFxStyle(this.fxMark, theme, true);
      });
    });

    // Create Mode controls
    document.getElementById('btn-create-back')?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playPageTurn();
      if (this.createReturnScreen === 'bookshelf') {
        this.renderBookshelf();
        this.showScreen('bookshelf');
      } else {
        this.showScreen('title');
      }
    });

    this.btnCreateToolTap?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.createEditor.setTool('tap');
    });

    this.btnCreateToolDraw?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.createEditor.setTool('draw');
    });

    this.btnCreateNextStroke?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.createEditor.nextStroke();
    });

    this.btnCreateCloseLoop?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.createEditor.toggleCloseLoop();
    });

    this.btnCreateUndo?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      if (this.createEditor.undo()) {
        this.audio.playUndo();
      }
    });

    this.btnCreateClear?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      if (this.createEditor.getTotalDotCount() > 0) {
        this.createEditor.clear();
        this.audio.playUndo();
      }
    });

    this.btnCreateSave?.addEventListener('click', () => {
      this.userHasInteracted = true;
      this.audio.unlockAndStartBgm();
      this.saveAndPlayCustomPuzzle();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.fxModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeFxModal();
        }
        return;
      }
      if (this.printModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closePrintModal();
        }
        return;
      }
      if (this.screen === 'create') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
            e.preventDefault();
            if (this.createEditor.undo()) {
              this.audio.playUndo();
            }
            return;
          }
        }
      }
      if (this.coloring.isActive()) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.exitColoringMode(false);
          return;
        }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (this.coloring.undo()) {
            this.audio.playUndo();
          }
          return;
        }
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.playPageFlipFlutter(3);
        this.openPuzzle(this.currentPuzzle.id, true);
      }
    });
  }

  private initCreateThemeSwatches(): void {
    if (!this.createThemeRow) return;
    this.createThemeRow.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (const theme of CUSTOM_BOOK_THEMES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'create-theme-swatch';
      btn.dataset.createTheme = theme.id;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-label', `${theme.label}いろ`);
      btn.title = `${theme.label}いろ`;
      btn.style.background = `linear-gradient(135deg, ${theme.inkColor} 0%, ${theme.accentColor} 100%)`;
      btn.addEventListener('click', () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.createEditor.setTheme(theme.id);
      });
      frag.appendChild(btn);
    }
    this.createThemeRow.appendChild(frag);
  }

  private openCreateMode(returnTo: ScreenName = 'title'): void {
    this.createReturnScreen = returnTo === 'bookshelf' ? 'bookshelf' : 'title';
    this.createEditor.resetFresh();
    this.createEditor.setNumberingMode(this.activeMode);
    if (this.createTitleInput) {
      this.createTitleInput.value = '';
    }
    this.updateCreateUi();
    this.showScreen('create');
  }

  private updateCreateUi(): void {
    const totalDots = this.createEditor.getTotalDotCount();
    const strokeCount = this.createEditor.getActiveStrokeCount();
    const tool = this.createEditor.getTool();
    const themeId = this.createEditor.getThemeId();

    if (this.createStatusBadge) {
      this.createStatusBadge.textContent = `${totalDots} てん・${strokeCount} 線`;
    }

    if (this.btnCreateToolTap && this.btnCreateToolDraw) {
      const isTap = tool === 'tap';
      this.btnCreateToolTap.classList.toggle('active', isTap);
      this.btnCreateToolTap.setAttribute('aria-pressed', String(isTap));
      this.btnCreateToolDraw.classList.toggle('active', !isTap);
      this.btnCreateToolDraw.setAttribute('aria-pressed', String(!isTap));
    }

    if (this.btnCreateNextStroke) {
      this.btnCreateNextStroke.disabled = !this.createEditor.canStartNextStroke();
    }

    if (this.btnCreateCloseLoop) {
      const canClose = this.createEditor.canToggleCloseLoop();
      const isClosed = this.createEditor.isTargetStrokeClosed();
      this.btnCreateCloseLoop.disabled = !canClose;
      this.btnCreateCloseLoop.classList.toggle('is-closed', isClosed);
      this.btnCreateCloseLoop.textContent = isClosed ? '➰ ひらく' : '⭕ とじる';
    }

    if (this.btnCreateUndo) {
      this.btnCreateUndo.disabled = !this.createEditor.canUndo();
    }

    if (this.btnCreateClear) {
      this.btnCreateClear.disabled = totalDots === 0;
    }

    if (this.btnCreateSave) {
      this.btnCreateSave.disabled = !this.createEditor.canSave();
    }

    if (this.createThemeRow) {
      this.createThemeRow
        .querySelectorAll<HTMLButtonElement>('[data-create-theme]')
        .forEach((btn) => {
          const isSel = btn.dataset.createTheme === themeId;
          btn.classList.toggle('selected', isSel);
          btn.setAttribute('aria-checked', String(isSel));
        });
    }

    if (this.createHintPill) {
      if (totalDots === 0) {
        this.createHintPill.textContent =
          tool === 'tap'
            ? '✨ タップで点をうつか、「なぞって描く」で自由に線をかいてみよう'
            : '🖌️ キャンバスをなぞって描くと、じどうで点つなぎになるよ！';
      } else if (!this.createEditor.canSave()) {
        this.createHintPill.textContent = `あと ${Math.max(1, MIN_CREATE_DOTS - this.createEditor.getPlayableDotCount())} てん 打つと「ほぞんしてあそぶ」ができるよ！`;
      } else if (totalDots >= MAX_CREATE_DOTS) {
        this.createHintPill.textContent = `✨ ${MAX_CREATE_DOTS}てん いっぱい！タイトルをつけて「ほぞんしてあそぶ」をおそう`;
      } else {
        this.createHintPill.textContent =
          '✨ 目やまどを分けたいときは「つぎの線へ」、できたら「ほぞんしてあそぶ」！';
      }
    }
  }

  private saveAndPlayCustomPuzzle(): void {
    const validStrokes = this.createEditor.getValidStrokes();
    const playableDots = validStrokes.reduce((sum, s) => sum + s.pts.length, 0);
    if (validStrokes.length === 0 || playableDots < MIN_CREATE_DOTS) {
      if (this.createHintPill) {
        this.createHintPill.textContent = `てんを ${MIN_CREATE_DOTS}てん いじょう打ってから ほぞんしてね！`;
      }
      this.audio.playWrong();
      return;
    }

    const rawTitle = this.createTitleInput?.value.trim() ?? '';
    const defaultTitle = `わたしの点つなぎ ${this.customRecords.length + 1}`;
    const record: CustomPuzzleRecord = {
      id: createCustomPuzzleId(),
      title: (rawTitle || defaultTitle).slice(0, 24),
      themeId: this.createEditor.getThemeId(),
      strokes: validStrokes,
      createdAt: Date.now(),
    };

    this.customRecords = [record, ...this.customRecords];
    saveCustomRecords(this.customRecords);
    this.rebuildCustomPuzzles();

    this.updateTitleProgress();
    this.renderBookshelf();
    this.audio.playComplete();
    this.audio.playPageFlipFlutter(3);

    this.openPuzzle(record.id, true);
  }

  private deleteCustomPuzzle(puzzleId: string): void {
    const prevLen = this.customRecords.length;
    this.customRecords = this.customRecords.filter((r) => r.id !== puzzleId);
    if (this.customRecords.length === prevLen) return;

    saveCustomRecords(this.customRecords);
    this.rebuildCustomPuzzles();

    this.saveData.completedIds = this.saveData.completedIds.filter((id) => id !== puzzleId);
    if (this.saveData.lastPuzzleId === puzzleId) {
      this.saveData.lastPuzzleId = PUZZLES[0].id;
    }
    if (this.currentPuzzle.id === puzzleId) {
      this.currentPuzzle = PUZZLES[0];
    }
    this.pendingDeleteId = null;
    this.persistSave();
    this.updateTitleProgress();
    this.renderBookshelf();
    this.syncGameHandle();
  }

  private applyFxStyleToRenderers(): void {
    this.puzzleCanvas.setFxStyle(this.fxMark, this.fxColorTheme);
    this.celebrationFx.setFxStyle(this.fxMark, this.fxColorTheme);
  }

  private setFxStyle(
    mark: FxMarkStyle,
    colorTheme: FxColorTheme,
    showPreview = false,
  ): void {
    this.fxMark = mark;
    this.fxColorTheme = colorTheme;
    this.saveData.fxMark = mark;
    this.saveData.fxColorTheme = colorTheme;
    this.applyFxStyleToRenderers();
    this.updateFxStyleUi();
    this.saveLocalFxStyle();
    this.persistSave();
    this.syncGameHandle();
    if (showPreview) {
      this.triggerFxPreviewBurst();
    }
  }

  private triggerFxPreviewBurst(): void {
    const rect = this.fxModalCard?.getBoundingClientRect() ?? null;
    this.celebrationFx.triggerPreview(
      rect,
      this.currentPuzzle.accentColor,
      this.currentPuzzle.inkColor,
    );
  }

  private openFxModal(): void {
    if (!this.fxModal) return;
    this.fxModalOpen = true;
    const showPuzzleActions = this.screen === 'playing' && !this.coloring.isActive();
    this.fxModal.classList.toggle('is-playing-context', showPuzzleActions);
    this.fxModal.classList.add('open');
    this.fxModal.setAttribute('aria-hidden', 'false');
    document.querySelectorAll<HTMLButtonElement>('.btn-fx-picker').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'true');
    });
    this.updateModeButtons();
    this.updateFxStyleUi();
  }

  private closeFxModal(): void {
    if (!this.fxModal) return;
    this.fxModalOpen = false;
    this.fxModal.classList.remove('open');
    this.fxModal.setAttribute('aria-hidden', 'true');
    document.querySelectorAll<HTMLButtonElement>('.btn-fx-picker').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  private updateFxStyleUi(): void {
    const markOpt = getFxMarkOption(this.fxMark);
    const colorOpt = getFxColorOption(this.fxColorTheme);
    const themeSwatch =
      this.fxColorTheme === 'theme'
        ? `linear-gradient(135deg, ${this.currentPuzzle.inkColor} 0%, ${this.currentPuzzle.accentColor} 100%)`
        : colorOpt.swatch;

    document.querySelectorAll<HTMLButtonElement>('.btn-fx-picker').forEach((btn) => {
      const dot = btn.querySelector<HTMLElement>('.fx-btn-dot');
      if (dot) dot.style.background = themeSwatch;
      btn.setAttribute(
        'aria-label',
        `せってい（いまのマーク：${markOpt.label}・${colorOpt.label}）`,
      );
    });

    document.querySelectorAll<HTMLButtonElement>('[data-fx-mark]').forEach((btn) => {
      const isSel = btn.dataset.fxMark === this.fxMark;
      btn.classList.toggle('selected', isSel);
      btn.setAttribute('aria-pressed', String(isSel));
    });

    document.querySelectorAll<HTMLButtonElement>('[data-fx-color]').forEach((btn) => {
      const isSel = btn.dataset.fxColor === this.fxColorTheme;
      btn.classList.toggle('selected', isSel);
      btn.setAttribute('aria-pressed', String(isSel));
      if (btn.dataset.fxColor === 'theme') {
        const swatch = btn.querySelector<HTMLElement>('.fx-color-swatch');
        if (swatch) {
          swatch.style.background = `linear-gradient(135deg, ${this.currentPuzzle.inkColor} 0%, ${this.currentPuzzle.accentColor} 100%)`;
        }
      }
    });
  }

  private updateFilterButtons(): void {
    document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.category === this.filterCategory);
    });
    document.querySelectorAll<HTMLButtonElement>('[data-difficulty]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.difficulty === this.filterDifficulty);
    });
  }

  private getFilteredPuzzles(): PuzzleDef[] {
    return this.getAllPuzzles().filter((p) => {
      if (this.filterCategory !== 'all' && p.category !== this.filterCategory) return false;
      if (this.filterDifficulty !== 'all' && p.difficulty !== this.filterDifficulty) return false;
      return true;
    });
  }

  private setModePreference(pref: ModePreference): void {
    this.saveData.modePreference = pref;
    this.resolveActiveMode();
    this.puzzleCanvas.setMode(this.activeMode);
    this.createEditor.setNumberingMode(this.activeMode);
    this.updateModeButtons();
    this.updatePuzzleHud();
    if (this.printModalOpen) {
      this.renderPrintModalPreview();
    }
    this.persistSave();
    this.syncGameHandle();
  }

  private resolveActiveMode(): void {
    if (this.saveData.modePreference === 'random') {
      this.activeMode = pickRandomMode(this.activeMode);
    } else {
      this.activeMode = this.saveData.modePreference;
    }
  }

  private updateModeButtons(): void {
    const pref = this.saveData.modePreference;
    document.querySelectorAll<HTMLButtonElement>('.mode-chip').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.mode === pref);
    });
    document.querySelectorAll<HTMLButtonElement>('.hud-mode-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === pref);
    });
  }

  private updateMuteButtons(): void {
    const muted = this.audio.isMuted();
    document.querySelectorAll<HTMLButtonElement>('.btn-mute').forEach((btn) => {
      btn.textContent = muted ? '🔇 おと OFF' : '🔊 おと ON';
      btn.title = muted ? 'おとをオンにする' : 'おとをオフにする';
      btn.setAttribute('aria-label', muted ? 'おと OFF（タップでオンにする）' : 'おと ON（タップでオフにする）');
      btn.setAttribute('aria-pressed', String(!muted));
      btn.classList.toggle('is-muted', muted);
    });
  }

  private triggerScreenVeil(direction: 'forward' | 'back'): void {
    if (!this.screenTransitionVeil) return;
    if (this.screenVeilTimeout !== null) {
      window.clearTimeout(this.screenVeilTimeout);
      this.screenVeilTimeout = null;
    }

    this.screenTransitionVeil.classList.remove('active', 'sweep-forward', 'sweep-back');
    void this.screenTransitionVeil.offsetWidth;
    this.screenTransitionVeil.classList.add(
      'active',
      direction === 'forward' ? 'sweep-forward' : 'sweep-back',
    );

    this.screenVeilTimeout = window.setTimeout(() => {
      this.screenTransitionVeil?.classList.remove('active', 'sweep-forward', 'sweep-back');
      this.screenVeilTimeout = null;
    }, 480);
  }

  private showScreen(next: ScreenName, withVeil = true): void {
    const prev = this.screen;
    if (prev !== next) {
      this.pendingDeleteId = null;
      if (this.coloring.isActive()) {
        this.exitColoringMode(false);
      }
      this.celebrationFx.clear();
      if (withVeil && this.userHasInteracted) {
        const order: Record<ScreenName, number> = { title: 0, bookshelf: 1, create: 1, playing: 2 };
        this.triggerScreenVeil(order[next] >= order[prev] ? 'forward' : 'back');
      }
    }

    this.screen = next;
    this.screenTitle.classList.toggle('active', next === 'title');
    this.screenBookshelf.classList.toggle('active', next === 'bookshelf');
    this.screenPlaying.classList.toggle('active', next === 'playing');
    this.screenCreate.classList.toggle('active', next === 'create');
    if (next === 'playing') {
      requestAnimationFrame(() => {
        this.puzzleCanvas.resize();
        this.celebrationFx.resize();
      });
    } else if (next === 'create') {
      requestAnimationFrame(() => {
        this.createEditor.resize();
        this.createEditor.render();
      });
    }
    this.syncGameHandle();
  }

  private triggerPageFlipAnimation(kind: 'next' | 'clear'): void {
    if (this.pageTurnTimeout !== null) {
      window.clearTimeout(this.pageTurnTimeout);
      this.pageTurnTimeout = null;
    }

    this.storybookPage.classList.remove('page-turning', 'page-celebrating');
    this.pageFlipOverlay.classList.remove('flip-next', 'flip-clear');
    void this.pageFlipOverlay.offsetWidth;

    if (kind === 'next') {
      this.storybookPage.classList.add('page-turning');
      this.pageFlipOverlay.classList.add('flip-next');
    } else {
      this.storybookPage.classList.add('page-celebrating');
      this.pageFlipOverlay.classList.add('flip-clear');
    }

    this.pageTurnTimeout = window.setTimeout(() => {
      this.storybookPage.classList.remove('page-turning', 'page-celebrating');
      this.pageFlipOverlay.classList.remove('flip-next', 'flip-clear');
      this.pageTurnTimeout = null;
    }, kind === 'clear' ? 1080 : 860);
  }

  private initColoringPalette(): void {
    if (!this.coloringPaletteEl) return;
    this.coloringPaletteEl.innerHTML = '';
    const frag = document.createDocumentFragment();

    STORYBOOK_PALETTE.forEach((swatch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = swatch.isEraser ? 'color-swatch eraser-swatch' : 'color-swatch';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-label', swatch.label);
      btn.setAttribute('title', swatch.label);
      btn.dataset.swatchIndex = String(idx);
      if (swatch.isEraser) {
        btn.textContent = '🤍';
      } else {
        btn.style.backgroundColor = swatch.color;
      }
      btn.addEventListener('click', () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.selectColorSwatch(idx);
      });
      frag.appendChild(btn);
    });

    this.coloringPaletteEl.appendChild(frag);
    this.selectColorSwatch(0);
  }

  private selectColorSwatch(index: number): void {
    const swatch = STORYBOOK_PALETTE[index] ?? STORYBOOK_PALETTE[0];
    this.coloring.setSelectedIndex(index);

    this.coloringPaletteEl
      .querySelectorAll<HTMLButtonElement>('.color-swatch')
      .forEach((btn) => {
        const isSel = Number(btn.dataset.swatchIndex) === index;
        btn.classList.toggle('selected', isSel);
        btn.setAttribute('aria-checked', String(isSel));
      });

    if (this.coloringActiveDot) {
      this.coloringActiveDot.style.backgroundColor = swatch.color;
    }
    if (this.coloringActiveName) {
      this.coloringActiveName.textContent = swatch.label;
    }
    this.syncGameHandle();
  }

  private enterColoringMode(): boolean {
    if (this.screen !== 'playing' || !this.puzzleCanvas.getIsComplete()) {
      return false;
    }
    if (this.coloring.isActive()) {
      return true;
    }

    this.audio.playPageTurn();
    this.coloring.enter();
    this.screenPlaying.classList.add('coloring-mode');
    this.storybookPage.classList.add('coloring-mode');
    this.canvasEl.classList.add('coloring-hidden');
    this.completeBanner.classList.remove('visible');
    this.hintPill.style.display = 'none';
    this.coloringToolbar.classList.add('visible');
    this.puzzleProgressEl.textContent = '🎨 ぬりえモード';
    this.syncGameHandle();
    return true;
  }

  private exitColoringMode(fromDoneButton: boolean): void {
    if (!this.coloring.isActive()) return;

    const hadCustom = this.coloring.hasCustomColors();
    this.coloring.exit();
    this.screenPlaying.classList.remove('coloring-mode');
    this.storybookPage.classList.remove('coloring-mode');
    this.coloringToolbar.classList.remove('visible');

    // Keep the player's custom-colored SVG visible on the completion screen
    this.canvasEl.classList.toggle('coloring-hidden', hadCustom);

    if (this.puzzleCanvas.getIsComplete()) {
      this.completeBanner.classList.add('visible');
    }

    this.updatePuzzleHud();

    if (fromDoneButton && hadCustom) {
      this.audio.playComplete();
      this.celebrationFx.trigger(
        this.storybookPage.getBoundingClientRect(),
        this.currentPuzzle.accentColor,
        this.currentPuzzle.inkColor,
      );
    } else if (fromDoneButton) {
      this.audio.playClick();
    }

    this.syncGameHandle();
  }

  private openPuzzle(puzzleId: string, withPageTurn: boolean): void {
    const found = this.getAllPuzzles().find((p) => p.id === puzzleId) ?? PUZZLES[0];
    this.currentPuzzle = found;
    this.saveData.lastPuzzleId = found.id;
    if (this.saveData.modePreference === 'random') {
      this.activeMode = pickRandomMode(this.activeMode);
    }
    this.persistSave();
    this.showScreen('playing', withPageTurn);
    this.loadPuzzleIntoStage(found, withPageTurn);
  }

  private loadPuzzleIntoStage(puzzle: PuzzleDef, withPageTurn: boolean): void {
    this.celebrationFx.clear();
    this.coloring.resetForNewPuzzle();
    this.screenPlaying.classList.remove('coloring-mode');
    this.storybookPage.classList.remove('coloring-mode');
    this.canvasEl.classList.remove('coloring-hidden');
    this.coloringToolbar.classList.remove('visible');
    this.svgLayer.classList.remove('revealed');
    this.svgLayer.innerHTML = puzzle.svgContent;
    this.completeBanner.classList.remove('visible');
    this.hintPill.style.display = '';

    this.puzzleCanvas.setPuzzle(puzzle, this.activeMode);
    this.puzzleCanvas.resize();
    this.updateFxStyleUi();
    this.updatePuzzleHud();
    this.syncGameHandle();

    if (withPageTurn) {
      this.triggerPageFlipAnimation('next');
    }
  }

  private updatePuzzleHud(): void {
    const total = this.currentPuzzle.dots.length;
    const connected = this.puzzleCanvas.getConnectedIndex() + 1;
    const isComplete = this.puzzleCanvas.getIsComplete();

    this.puzzleTitleEl.textContent = this.currentPuzzle.title;
    if (this.coloring.isActive()) {
      this.puzzleProgressEl.textContent = '🎨 ぬりえモード';
      return;
    }
    this.puzzleProgressEl.textContent = `${connected} / ${total}`;

    if (isComplete) {
      this.hintPill.style.display = 'none';
      return;
    }

    const nextIdx = this.puzzleCanvas.getConnectedIndex() + 1;
    const nextLabel = getDotLabel(nextIdx, this.activeMode);
    const modeTag =
      this.saveData.modePreference === 'random'
        ? `（${getModeFullLabel(this.activeMode)}）`
        : '';
    const verb = this.isCoarsePointer ? 'タップ' : 'クリック';

    if (this.puzzleCanvas.isNextDotNewStroke()) {
      const partName = this.puzzleCanvas.getNextPartName();
      const partText = partName ? `「${partName}」` : 'あたらしい線';
      this.hintPill.innerHTML = `✨ ここで線おわり！ つぎは ${partText} <strong>「${nextLabel}」</strong> からスタート${modeTag}`;
    } else {
      const partName = this.puzzleCanvas.getCurrentPartName();
      const partPrefix = partName ? `【${partName}】 ` : '';
      this.hintPill.innerHTML = `${partPrefix}つぎの点 <strong>「${nextLabel}」</strong> を${verb}してつなごう${modeTag}`;
    }
  }

  private handlePuzzleComplete(): void {
    this.audio.playPageFlipFlutter(2);
    this.audio.playComplete();
    this.triggerPageFlipAnimation('clear');
    this.celebrationFx.trigger(
      this.storybookPage.getBoundingClientRect(),
      this.currentPuzzle.accentColor,
      this.currentPuzzle.inkColor,
    );
    this.svgLayer.classList.add('revealed');
    this.hintPill.style.display = 'none';
    this.completeTitle.textContent = `✨ かんせい！「${this.currentPuzzle.title}」`;
    this.completeBanner.classList.add('visible');

    if (!this.saveData.completedIds.includes(this.currentPuzzle.id)) {
      this.saveData.completedIds.push(this.currentPuzzle.id);
      this.persistSave();
      this.updateTitleProgress();
      this.renderTitleEntrances();
      this.renderBookshelf();
    }
    this.syncGameHandle();
  }

  private renderBookshelf(): void {
    const doneSet = new Set(this.saveData.completedIds);
    const totalCount = this.getAllPuzzles().length;
    this.shelfProgress.textContent = `${doneSet.size} / ${totalCount} かんせい`;

    if (this.tabCustomBooks) {
      this.tabCustomBooks.textContent =
        this.customPuzzles.length > 0
          ? `✏️ じぶんのえほん (${this.customPuzzles.length})`
          : '✏️ じぶんのえほん';
    }

    const filtered = this.getFilteredPuzzles();
    if (this.filterCountEl) {
      this.filterCountEl.textContent = `${filtered.length} さつ`;
    }

    const catMap = new Map(CATEGORIES.map((c) => [c.id, c]));
    this.shelfGrid.innerHTML = '';

    const frag = document.createDocumentFragment();

    // Empty state for "じぶんのえほん" tab when user hasn't created any puzzles yet
    if (this.filterCategory === 'custom' && this.customPuzzles.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'custom-empty-state';
      empty.innerHTML = `
        <div class="custom-empty-icon" aria-hidden="true">✏️📖</div>
        <h3 class="custom-empty-title">まだ じぶんのえほんが ないよ</h3>
        <p class="custom-empty-desc">
          すきな絵を かいたり 点をうったりして、<br>
          せかいに ひとつだけの 点つなぎパズルを つくってみよう！
        </p>
        <button type="button" class="btn-create" id="btn-empty-create">✏️ あたらしく つくる</button>
      `;
      empty.querySelector('#btn-empty-create')?.addEventListener('click', () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.openCreateMode('bookshelf');
      });
      frag.appendChild(empty);
      this.shelfGrid.appendChild(frag);
      return;
    }

    // "+ あたらしくつくる" card inside the "じぶんのえほん" tab
    if (this.filterCategory === 'custom') {
      const addCard = document.createElement('button');
      addCard.type = 'button';
      addCard.className = 'book-card-create-new';
      addCard.innerHTML = `
        <span class="book-create-new-icon" aria-hidden="true">＋</span>
        <span class="book-create-new-title">あたらしく つくる</span>
        <span class="book-create-new-sub">オリジナル点つなぎを追加しよう</span>
      `;
      addCard.addEventListener('click', () => {
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageTurn();
        this.openCreateMode('bookshelf');
      });
      frag.appendChild(addCard);
    }

    for (const puzzle of filtered) {
      const isDone = doneSet.has(puzzle.id);
      const isCustom = Boolean(puzzle.isCustom);
      const diff = DIFFICULTY_META[puzzle.difficulty];
      const cat = catMap.get(puzzle.category);
      const strokeCount = getStrokes(puzzle.dots, puzzle.closeLoop).length;
      const safeTitle = escapeHtml(puzzle.title);
      const isConfirmingDelete = this.pendingDeleteId === puzzle.id;

      const card = document.createElement('div');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.className = isDone ? 'book-card completed' : 'book-card';
      card.style.setProperty('--spine-color', puzzle.spineColor);

      const thumbSvg = puzzle.svgContent
        .replace(/\bid="([^"]+)"/g, 'id="shelf-$1"')
        .replace(/url\(#([^)]+)\)/g, 'url(#shelf-$1)');
      const previewMarkup = isDone
        ? `<svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">${thumbSvg}</svg>`
        : this.buildMysteryDotPreviewSvg(puzzle);

      const deleteBtnHtml = isCustom
        ? `<button type="button" class="book-card-delete-btn${isConfirmingDelete ? ' confirming' : ''}" aria-label="${safeTitle}をけす" title="このパズルをけす">${isConfirmingDelete ? 'ほんとうにけす？' : '🗑 けす'}</button>`
        : '';

      card.innerHTML = `
        <div class="book-card-art">
          ${previewMarkup}
          <span class="book-diff-badge" style="color:${diff.color};background:${diff.bg}">${diff.label}</span>
          ${isCustom ? '<span class="book-custom-badge">✏️ オリジナル</span>' : ''}
          ${isDone ? '<span class="book-clear-badge">★ かんせい</span>' : ''}
        </div>
        <div class="book-card-title">${safeTitle}</div>
        <div class="book-card-meta">
          <span>${isCustom ? '✏️' : cat ? cat.icon : ''} ${puzzle.dots.length}てん・${strokeCount}線</span>
          <span class="book-card-actions">
            ${deleteBtnHtml}
            <button type="button" class="book-card-print-btn" aria-label="${safeTitle}を印刷する" title="このパズルを印刷する">🖨️ 印刷</button>
          </span>
        </div>
      `;

      const openThisPuzzle = () => {
        this.pendingDeleteId = null;
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playPageFlipFlutter(3);
        this.openPuzzle(puzzle.id, true);
      };

      card.addEventListener('click', openThisPuzzle);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openThisPuzzle();
        }
      });

      const printBtn = card.querySelector<HTMLButtonElement>('.book-card-print-btn');
      printBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        triggerPuzzlePrint(this.printSheet, puzzle, this.activeMode);
      });

      const deleteBtn = card.querySelector<HTMLButtonElement>('.book-card-delete-btn');
      deleteBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.userHasInteracted = true;
        this.audio.unlockAndStartBgm();
        if (this.pendingDeleteId === puzzle.id) {
          this.audio.playUndo();
          this.deleteCustomPuzzle(puzzle.id);
        } else {
          this.audio.playClick();
          this.pendingDeleteId = puzzle.id;
          this.renderBookshelf();
        }
      });

      frag.appendChild(card);
    }
    this.shelfGrid.appendChild(frag);
  }

  private openPrintModal(initialCategory: PuzzleCategory | 'all' = 'all'): void {
    this.printModalCategory = initialCategory;
    if (this.printCatSelect) {
      this.printCatSelect.value = initialCategory;
    }

    const pool = this.getPrintModalPuzzles();
    if (pool.some((p) => p.id === this.currentPuzzle.id)) {
      this.printModalPuzzle = this.currentPuzzle;
    } else if (pool.length > 0) {
      this.printModalPuzzle = pool[0];
    } else {
      this.printModalPuzzle = PUZZLES[0];
    }

    this.printModalOpen = true;
    this.printModal.classList.add('open');
    this.printModal.setAttribute('aria-hidden', 'false');
    this.updateModeButtons();
    this.renderPrintModalPreview();
    this.renderPrintModalList(true);
  }

  private closePrintModal(): void {
    this.printModalOpen = false;
    this.printModal.classList.remove('open');
    this.printModal.setAttribute('aria-hidden', 'true');
  }

  private getPrintModalPuzzles(): PuzzleDef[] {
    const all = this.getAllPuzzles();
    if (this.printModalCategory === 'all') {
      return all;
    }
    return all.filter((p) => p.category === this.printModalCategory);
  }

  private renderPrintModalPreview(): void {
    const puzzle = this.printModalPuzzle;
    const diff = DIFFICULTY_META[puzzle.difficulty];
    const rangeText = getModeRangeText(this.activeMode, puzzle.dots.length);

    this.printPreviewBox.innerHTML = buildPrintWorksheetSvg(
      puzzle,
      this.activeMode,
      'print-preview-svg',
    );
    this.printPreviewName.textContent = puzzle.title;
    this.printPreviewMeta.textContent = `${diff.label}・${puzzle.dots.length}てん・${rangeText}`;
  }

  private renderPrintModalList(scrollSelectedIntoView = false): void {
    const pool = this.getPrintModalPuzzles();
    const catMap = new Map(CATEGORIES.map((c) => [c.id, c]));
    this.printPuzzleList.innerHTML = '';

    const frag = document.createDocumentFragment();
    let selectedBtn: HTMLButtonElement | null = null;

    for (const puzzle of pool) {
      const diff = DIFFICULTY_META[puzzle.difficulty];
      const cat = catMap.get(puzzle.category);
      const isSelected = puzzle.id === this.printModalPuzzle.id;
      const safeTitle = escapeHtml(puzzle.title);

      const item = document.createElement('button');
      item.type = 'button';
      item.className = isSelected ? 'print-puzzle-item selected' : 'print-puzzle-item';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(isSelected));
      item.innerHTML = `
        <span>${puzzle.isCustom ? '✏️' : cat ? cat.icon : ''} ${safeTitle}</span>
        <span class="print-puzzle-item-meta">${diff.label}・${puzzle.dots.length}てん</span>
      `;
      item.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.printModalPuzzle = puzzle;
        this.renderPrintModalPreview();
        this.renderPrintModalList(false);
      });

      if (isSelected) {
        selectedBtn = item;
      }
      frag.appendChild(item);
    }

    this.printPuzzleList.appendChild(frag);
    if (scrollSelectedIntoView && selectedBtn) {
      selectedBtn.scrollIntoView({ block: 'nearest' });
    }
  }

  private buildMysteryDotPreviewSvg(puzzle: PuzzleDef): string {
    const strokes = getStrokes(puzzle.dots, puzzle.closeLoop);
    const strokeLines = strokes
      .map((s, sIdx) => {
        const pts = puzzle.dots.slice(s.start, s.end + 1);
        const pointsStr = pts.map((d) => `${d.x},${d.y}`).join(' ');
        const tag = s.closeLoop && pts.length >= 3 ? 'polygon' : 'polyline';
        return `<${tag} points="${pointsStr}" fill="none" stroke="${puzzle.inkColor}" stroke-width="${sIdx === 0 ? 5.5 : 4}" stroke-dasharray="9 13" opacity="${sIdx === 0 ? 0.34 : 0.24}" stroke-linecap="round" stroke-linejoin="round"/>`;
      })
      .join('');

    const dotsCircles = puzzle.dots
      .map(
        (d, idx) =>
          `<circle cx="${d.x}" cy="${d.y}" r="${idx === 0 ? 11 : d.newStroke ? 8.5 : 6}" fill="${idx === 0 ? '#f5b841' : puzzle.inkColor}" opacity="${idx === 0 ? 1 : 0.72}" />`,
      )
      .join('');

    return `
      <svg viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="600" height="600" fill="#fbf5e8"/>
        ${strokeLines}
        ${dotsCircles}
      </svg>
    `;
  }

  private stepSimulation(dt: number): void {
    this.puzzleCanvas.update(dt);
    if (this.screen === 'playing') {
      this.puzzleCanvas.render();
    }
    if (this.screen === 'create') {
      this.createEditor.update(dt);
      this.createEditor.render();
    }
    this.celebrationFx.update(dt);
    this.celebrationFx.render();
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastRafTime) / 1000));
    this.lastRafTime = now;
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    requestAnimationFrame((t) => this.loop(t));
  }

  private buildStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.saveData.completedIds.length * 100 + this.puzzleCanvas.getConnectedIndex() * 10,
      completedCount: this.saveData.completedIds.length,
      totalPuzzles: this.getAllPuzzles().length,
      customPuzzleCount: this.customPuzzles.length,
      puzzleId: this.currentPuzzle.id,
      puzzleTitle: this.currentPuzzle.title,
      puzzleCategory: this.currentPuzzle.category,
      puzzleDifficulty: this.currentPuzzle.difficulty,
      connectedIndex: this.puzzleCanvas.getConnectedIndex(),
      totalDots: this.currentPuzzle.dots.length,
      strokeCount: this.puzzleCanvas.getStrokeCount(),
      currentStroke: this.puzzleCanvas.getCurrentStrokeIndex(),
      isComplete: this.puzzleCanvas.getIsComplete(),
      numberingMode: this.activeMode,
      modePreference: this.saveData.modePreference,
      fxMark: this.fxMark,
      fxColorTheme: this.fxColorTheme,
      muted: this.audio.isMuted(),
      coloringMode: this.coloring.isActive(),
      coloredCount: this.coloring.getColoredRegionCount(),
      selectedColor: this.coloring.getSelectedColor(),
      filterCategory: this.filterCategory,
      filterDifficulty: this.filterDifficulty,
      createDotCount: this.createEditor.getTotalDotCount(),
      createStrokeCount: this.createEditor.getActiveStrokeCount(),
    };
  }

  private syncGameHandle(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private registerWindowGame(): void {
    const handle: GameHandle = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.syncGameHandle();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastRafTime = performance.now();
      },
      startPuzzle: (puzzleId: string) => {
        this.openPuzzle(puzzleId, false);
      },
      openBookshelf: (opts) => {
        this.openBookshelfWithFilter(opts);
      },
      openCreateMode: () => {
        this.openCreateMode('title');
      },
      connectNext: () => {
        return this.puzzleCanvas.connectNextProgrammatically();
      },
      setMode: (mode: ModePreference) => {
        this.setModePreference(mode);
      },
      setFxStyle: (mark?: FxMarkStyle, colorTheme?: FxColorTheme) => {
        const nextMark = isValidFxMark(mark) ? mark : this.fxMark;
        const nextTheme = isValidFxColorTheme(colorTheme) ? colorTheme : this.fxColorTheme;
        this.setFxStyle(nextMark, nextTheme, false);
      },
      triggerHint: () => {
        this.puzzleCanvas.pulseHint();
      },
      enterColoringMode: () => {
        return this.enterColoringMode();
      },
      exitColoringMode: () => {
        this.exitColoringMode(false);
      },
      paintRegion: (regionIndex: number, color?: string) => {
        return this.coloring.paintRegionByIndex(regionIndex, color);
      },
      toggleMute: () => {
        const muted = this.audio.toggleMute();
        this.updateMuteButtons();
        this.syncGameHandle();
        return muted;
      },
      setMuted: (muted: boolean) => {
        const result = this.audio.setMuted(muted);
        this.updateMuteButtons();
        this.syncGameHandle();
        return result;
      },
    };
    window.game = handle;
  }
}

new DotToDotGame();
