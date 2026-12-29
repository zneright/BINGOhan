import { Grid3x3, Maximize, Menu, Mic, Minimize, Palette, Settings as Gear, SlidersHorizontal, Trophy } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CardsTab } from './components/CardsTab';
import { ControlPanel, MainButton, type CallControls } from './components/ControlPanel';
import { Modal, Segmented } from './components/controls';
import { CountdownRing } from './components/CountdownRing';
import { Mascot } from './components/Mascot';
import { MasterBoard } from './components/MasterBoard';
import { Motif } from './components/Motif';
import { PatternGrid, useShownMask } from './components/PatternGrid';
import { PatternPanel } from './components/PatternPanel';
import { SettingsModal } from './components/SettingsModal';
import { Stage } from './components/Stage';
import { VerifyModal } from './components/VerifyModal';
import { SAMPLE_BALL, WelcomeModal } from './components/WelcomeModal';
import { WinnerModal } from './components/WinnerModal';
import { resolvePattern, type Pattern } from './data/patterns';
import { BANTER, type BanterStyle } from './data/banter';
import { THEMES, type ThemeId } from './data/themes';
import { useAutoCaller } from './hooks/useAutoCaller';
import { useBingoGame } from './hooks/useBingoGame';
import { usePatternSpin } from './hooks/usePatternSpin';
import { usePersistentState } from './hooks/usePersistentState';
import { DEFAULT_VOLUME, revivePhrases, reviveSettings, type Settings } from './lib/settings';
import { claimSound, onSoundTaken } from './audio/engine';
import { duckMusic, setMusic, setMusicVolume, wakeMusic } from './audio/music';
import { playFanfare, setSfx, setSfxVolume } from './audio/sfx';
import { spokenBall } from './lib/bingo';
import { LanguageContext, TEXT, useText, type Language } from './lib/i18n';
import { pickVoice, playClip, setVoiceVolume, speak, stopSpeaking, useVoices } from './lib/speech';

type Dialog = 'welcome' | 'menu' | 'controls' | 'settings' | 'verify' | 'winner';

export function App() {
  const [settings, setSettings] = usePersistentState('bingohan:settings', reviveSettings);
  const [straightEdits, setStraightEdits] = usePersistentState('bingohan:phrases', revivePhrases);
  const [wittyEdits, setWittyEdits] = usePersistentState('bingohan:witty', revivePhrases);
  const witty = settings.banterStyle === 'witty';
  const [phrases, setPhrases] = witty ? [wittyEdits, setWittyEdits] : [straightEdits, setStraightEdits];
  const banter = BANTER[settings.banterStyle];
  /** The recording of a phrase, or null if the host has changed its words. */
  const clipOf = (n: number, text: string) => (text === banter.phrases[n] ? `${banter.clip}${n}` : null);
  const t = TEXT[settings.language];
  const [tab, setTab] = useState<'caller' | 'cards'>('caller');
  const [welcomed, setWelcomed] = usePersistentState('bingohan:welcomed', (saved) => saved === true);
  const [dialog, setDialog] = useState<Dialog | null>(welcomed ? null : 'welcome');
  const [tv, setTv] = useState(false);
  const [running, setRunning] = useState(false);

  const voices = useVoices();
  const voice = pickVoice(voices, settings.voiceURI);

  const phraseFor = (n: number) =>
    settings.banter ? (phrases[n] ?? banter.phrases[n]).trim() || null : null;
  /** The recorded caller, or a browser voice if the host picked one or there is no recording. */
  const perform = async (text: string, clip: string | null) => {
    if (clip && settings.voiceURI === null && (await playClip(clip, settings.rate))) return;
    await speak(text, voice, settings.rate);
  };
  const say = async (text: string, clip: string | null) => {
    if (!settings.voice) return;
    duckMusic(true);
    await perform(text, clip);
    duckMusic(false);
  };

  const sampleStyle = async (style: BanterStyle) => {
    const { phrases: lines, clip } = BANTER[style];
    duckMusic(true);
    await perform(lines[SAMPLE_BALL], `${clip}${SAMPLE_BALL}`);
    duckMusic(false);
  };

  const game = useBingoGame({
    phraseFor,
    sayPhrase: (text, n) => say(text, clipOf(n, text)),
    sayBall: (n) => say(spokenBall(n), `n${n}`),
    hush: stopSpeaking,
  });
  const { draw, reset, phase, busy, called, count, current, finished } = game;

  const change = useCallback(
    (patch: Partial<Settings>) => {
      setSettings((now) => ({ ...now, ...patch }));
      if (patch.mode) setRunning(false);
      if (patch.voice === false) stopSpeaking();
    },
    [setSettings],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);
  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);
  useEffect(() => setSfx(settings.theme, settings.sfx), [settings.theme, settings.sfx]);

  useEffect(() => {
    setVoiceVolume(settings.voiceVolume / 100);
    setSfxVolume(settings.sfxVolume / DEFAULT_VOLUME);
    setMusicVolume(settings.musicVolume / DEFAULT_VOLUME);
  }, [settings.voiceVolume, settings.sfxVolume, settings.musicVolume]);

  // Each draw turns the music into a build-up in the same key and beat. The winner's fanfare stops it.
  const mood = dialog === 'winner' ? null : busy ? 'tense' : 'calm';
  useEffect(() => {
    setMusic(settings.music && mood ? settings.theme : null, mood ?? 'calm');
  }, [settings.music, settings.theme, mood]);
  useEffect(() => () => setMusic(null), []);
  useEffect(() => {
    const wake = () => void claimSound().then(wakeMusic);
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    // Two open tabs would play the music twice, so this one stops when another is used.
    const release = onSoundTaken(() => {
      setRunning(false);
      stopSpeaking();
    });
    return () => {
      release();
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
    };
  }, []);
  useEffect(() => {
    if (finished) setRunning(false);
  }, [finished]);

  /* ----- Auto-caller ----- */

  const countdown = useAutoCaller({
    active: running && !busy && !finished && dialog === null,
    seconds: settings.seconds,
    cycle: count,
    onFire: draw,
  });

  const toggleRun = () => {
    if (!running && count === 0) void draw();
    setRunning(!running);
  };

  /* ----- Pattern ----- */

  const { spinningId, spin } = usePatternSpin((patternId) => change({ patternId }));
  const pattern = useMemo(
    () => resolvePattern(spinningId ?? settings.patternId, settings.customCells),
    [spinningId, settings.patternId, settings.customCells],
  );

  /* ----- Dialogs and views ----- */

  const openVerify = () => {
    setRunning(false);
    setDialog('verify');
  };

  const confirmWinner = () => {
    setDialog('winner');
    playFanfare();
    setTimeout(() => void say('Bingo! May nanalo na!', 'bingo'), 1900);
  };

  const newGame = () => {
    setRunning(false);
    if (dialog !== 'winner' && count > 0 && !confirm(t.newGameConfirm)) return;
    reset();
    setDialog(null);
  };

  const showTab = (next: typeof tab) => {
    if (next !== 'caller') setRunning(false);
    setTab(next);
  };

  const toggleTv = () => {
    if (tv) {
      if (document.fullscreenElement) void document.exitFullscreen();
      setTv(false);
    } else {
      setTab('caller');
      setTv(true);
      // If the browser refuses fullscreen, the TV layout still fills the window.
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setTv(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  /* ----- Keyboard ----- */

  const onKey = (e: KeyboardEvent) => {
    if (dialog || tab !== 'caller' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement;
    // Leave typing, sliders, and keyboard-focused buttons to the browser.
    if (target.closest('input, select, textarea') || (e.code === 'Space' && target.closest('button'))) return;
    const actions: Record<string, () => void> = {
      Space: () => (settings.mode === 'auto' ? !finished && toggleRun() : void draw()),
      KeyV: openVerify,
      KeyF: toggleTv,
      KeyB: () => change({ banter: !settings.banter }),
      KeyM: () => change({ voice: !settings.voice }),
      Escape: () => tv && toggleTv(),
    };
    const action = actions[e.code];
    if (!action) return;
    e.preventDefault();
    action();
  };
  const onKeyRef = useRef(onKey);
  useEffect(() => {
    onKeyRef.current = onKey;
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKeyRef.current(e);
    // A clicked button keeps focus, and Space would press it again instead of drawing.
    const release = (e: MouseEvent) => {
      const button = (e.target as HTMLElement).closest('button');
      if (e.detail > 0 && button) button.blur();
    };
    window.addEventListener('keydown', listener);
    window.addEventListener('click', release);
    return () => {
      window.removeEventListener('keydown', listener);
      window.removeEventListener('click', release);
    };
  }, []);

  const call: CallControls = {
    mode: settings.mode,
    phase,
    running,
    finished,
    started: count > 0,
    onDraw: () => void draw(),
    onToggleRun: toggleRun,
  };

  const stage = (
    <Stage
      phase={phase}
      current={current}
      phrase={current === null ? null : phraseFor(current)}
      pictured={current !== null && phraseFor(current) === banter.phrases[current] ? settings.banterStyle : null}
      called={called}
      tv={tv}
      theme={settings.theme}
    />
  );
  const board = <MasterBoard called={called} latest={phase === 'revealed' ? current : null} fill={tv} />;

  const actions = [
    ...(tab === 'caller' ? [{ id: 'controls', label: t.controls, Icon: SlidersHorizontal, run: () => setDialog('controls') }] : []),
    { id: 'tv', label: t.tvMode, Icon: Maximize, run: () => (setDialog(null), toggleTv()) },
    { id: 'settings', label: t.settings, Icon: Gear, run: () => setDialog('settings') },
  ];

  return (
    <LanguageContext value={settings.language}>
      {tv ? (
        <div className="flex min-h-dvh flex-col sm:h-dvh sm:overflow-hidden">
          <Motif theme={settings.theme} />
          <main className="flex min-h-0 flex-1 flex-col gap-[1.5vh] px-[2vw] py-[1.5vh]">
            <div className="flex min-h-0 flex-1 items-center gap-[2vw]">
              <div className="h-full min-w-0 flex-1">{stage}</div>
              <aside className="flex w-[min(17vw,30vh)] shrink-0 flex-col gap-3">
                {settings.usePattern && <TvPattern pattern={pattern} />}
                <p className="text-center text-[clamp(1rem,1.6vw,2rem)] font-bold tabular-nums">{called.length} / 75</p>
              </aside>
            </div>
            <div className="shrink-0 sm:h-[40vh]">{board}</div>
            <Mascot theme={settings.theme} busy={busy} className="!absolute bottom-[0.5vh] left-[2vw] hidden size-[10.5vh] lg:block" />
            <div className="flex shrink-0 items-center justify-center gap-3 lg:min-h-[8.5vh] opacity-60 transition-opacity focus-within:opacity-100 hover:opacity-100">
              <MainButton {...call} className="!w-auto !px-6 !py-1.5 !text-lg" />
              {settings.mode === 'auto' && <CountdownRing countdown={countdown} size={44} />}
              <button type="button" className="btn btn-pop" onClick={openVerify}>
                <Trophy size={18} /> BINGO!
              </button>
              <button type="button" className="btn" onClick={() => setDialog('controls')}>
                <SlidersHorizontal size={18} /> {t.controls}
              </button>
              <button type="button" className="btn" onClick={toggleTv}>
                <Minimize size={18} /> {t.exitTv}
              </button>
            </div>
          </main>
        </div>
      ) : (
        <div className={tab === 'caller' ? 'fit:flex fit:h-dvh fit:flex-col' : ''}>
          <Motif theme={settings.theme} />
          <div className={`mx-auto w-full max-w-[100rem] px-4 pb-8 sm:px-6 ${tab === 'caller' ? 'fit:flex fit:min-h-0 fit:flex-1 fit:flex-col fit:pb-4' : ''}`}>
            <header className="no-print flex items-center gap-3 py-3 short:py-2 lg:gap-5">
              <Mascot theme={settings.theme} busy={busy} className="z-10 -mt-3 -mr-1 -mb-7 hidden size-22 shrink-0 sm:block lg:-mr-3 short:size-20" />
              <h1 className="font-display text-[clamp(1rem,calc(15.6vw-33px),1.6rem)] leading-none sm:text-3xl xl:text-4xl">
                BINGO<span className="text-[var(--logo,var(--pop))]">han</span>
              </h1>
              <nav aria-label="Main" className="ml-auto flex gap-2 lg:ml-0">
                {([['caller', Mic], ['cards', Grid3x3]] as const).map(([id, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={t[id]}
                    aria-current={tab === id ? 'page' : undefined}
                    className={`btn px-3 ${tab === id ? 'btn-accent' : ''}`}
                    onClick={() => showTab(id)}
                  >
                    <Icon size={18} /> <span className="hidden sm:inline lg:hidden xl:inline">{t[id]}</span>
                  </button>
                ))}
              </nav>
              <button type="button" className="btn px-3 lg:hidden" aria-label={t.menu} onClick={() => setDialog('menu')}>
                <Menu size={20} />
              </button>
              <div className="ml-auto hidden items-center gap-2 lg:flex">
                <ThemeSelect value={settings.theme} onChange={(theme) => change({ theme })} />
                <LanguageSwitch value={settings.language} onChange={(language) => change({ language })} short />
                {actions.map(({ id, label, Icon, run }) => (
                  <button key={id} type="button" className="btn px-3" aria-label={label} title={label} onClick={run}>
                    <Icon size={20} />
                  </button>
                ))}
              </div>
            </header>

            {tab === 'cards' ? (
              <main><CardsTab settings={settings} onChange={change} /></main>
            ) : (
              <main className="flex min-w-0 flex-col gap-4 fit:min-h-0 fit:flex-1 short:gap-2.5">
                <div className="relative shrink-0">
                  <div className="panel px-6 py-4 short:py-2.5">{stage}</div>
                  {/* On phones the header has no room for it, so it stands on the corner of this panel. */}
                  <Mascot theme={settings.theme} busy={busy} className={`!absolute -top-5 -left-2.5 size-20 sm:hidden ${busy ? 'z-10' : 'z-40'}`} />
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-4 pb-1.5">
                  <MainButton {...call} className="!w-auto min-w-52 flex-[2] short:!min-h-12 short:!py-1.5" />
                  {settings.mode === 'auto' && <CountdownRing countdown={countdown} size={64} />}
                  <button type="button" className="btn btn-pop min-h-16 flex-1 short:min-h-12 rounded-2xl text-lg whitespace-nowrap" onClick={openVerify}>
                    <Trophy size={22} /> BINGO!
                  </button>
                </div>
                <section aria-label="Called numbers" className="panel p-4 fit:flex fit:min-h-0 fit:flex-1 fit:flex-col short:p-3">
                  <div className="mb-2 flex shrink-0 items-baseline short:mb-1 justify-between">
                    <h2 className="text-lg font-extrabold">{t.board}</h2>
                    <p className="font-semibold text-muted tabular-nums">{called.length} / 75</p>
                  </div>
                  <div className="fit:min-h-0 fit:flex-1">{board}</div>
                </section>
              </main>
            )}
          </div>
        </div>
      )}

      {dialog === 'welcome' && (
        <WelcomeModal
          settings={settings}
          onChange={change}
          onSample={(style) => void sampleStyle(style)}
          onDone={() => {
            stopSpeaking();
            setWelcomed(true);
            setDialog(null);
          }}
        />
      )}
      {dialog === 'menu' && (
        <Modal title={t.menu} onClose={() => setDialog(null)} className="max-w-sm">
          <div className="flex flex-col gap-4">
            <ThemeSelect value={settings.theme} onChange={(theme) => change({ theme })} />
            <LanguageSwitch value={settings.language} onChange={(language) => change({ language })} />
            {actions.map(({ id, label, Icon, run }) => (
              <button key={id} type="button" className="btn min-h-12 justify-start text-lg" onClick={run}>
                <Icon size={20} /> {label}
              </button>
            ))}
          </div>
        </Modal>
      )}
      {dialog === 'controls' && (
        <Modal title={t.controls} onClose={() => setDialog(null)} className="max-w-3xl">
          <div className="grid items-start gap-5 md:grid-cols-2">
            <ControlPanel
              settings={settings}
              onChange={change}
              started={count > 0}
              onNewGame={newGame}
              onSampleVoice={() => void perform(banter.phrases[1], `${banter.clip}1`)}
            />
            <PatternPanel settings={settings} onChange={change} pattern={pattern} spinning={spinningId !== null} onSpin={spin} />
          </div>
        </Modal>
      )}
      {dialog === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={change}
          phrases={phrases}
          onPhrases={setPhrases}
          voices={voices}
          onTest={(text, n) => void perform(text, clipOf(n, text))}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'verify' && (
        <VerifyModal
          called={called}
          pattern={settings.usePattern ? pattern : null}
          onClose={() => setDialog(null)}
          onWinner={confirmWinner}
        />
      )}
      {dialog === 'winner' && (
        <WinnerModal
          patternName={!settings.usePattern ? null : pattern.hint ? pattern.name : t.customPattern}
          ballCount={called.length}
          onNewGame={newGame}
          onContinue={() => setDialog(null)}
        />
      )}
    </LanguageContext>
  );
}

function TvPattern({ pattern }: { pattern: Pattern }) {
  const t = useText();
  return (
    <div className="flex flex-col gap-2">
      <PatternGrid cells={useShownMask(pattern)} />
      <p className="text-center text-[clamp(1rem,1.4vw,1.8rem)] leading-tight font-bold">{pattern.hint ? pattern.name : t.customPattern}</p>
    </div>
  );
}

function ThemeSelect({ value, onChange }: { value: ThemeId; onChange: (theme: ThemeId) => void }) {
  const t = useText();
  return (
    <label className="btn relative">
      <Palette size={18} />
      <select
        aria-label={t.theme}
        className="min-w-0 flex-1 bg-panel font-semibold text-ink"
        value={value}
        onChange={(e) => onChange(THEMES.find((theme) => theme.id === e.target.value)?.id ?? 'perya')}
      >
        {THEMES.map((theme) => (
          <option key={theme.id} value={theme.id}>{theme.name}</option>
        ))}
      </select>
    </label>
  );
}

function LanguageSwitch({ value, onChange, short }: { value: Language; onChange: (language: Language) => void; short?: boolean }) {
  const t = useText();
  return (
    <Segmented
      label={t.language}
      value={value}
      onChange={onChange}
      options={[
        { value: 'en', label: short ? 'EN' : 'English' },
        { value: 'fil', label: short ? 'TL' : 'Tagalog' },
      ]}
    />
  );
}
