"""
Records the bingo caller with VoxCPM2, on this computer. Nothing is sent anywhere.
It borrows the model, the "zephyr" voice, and the scripts of the Crown of the
Shattered Firmament project, and only reads from them.

  ~/crown-voices/venv/Scripts/python tools/make_voices.py            # record missing clips
  ~/crown-voices/venv/Scripts/python tools/make_voices.py p12 n12    # record these again

Clips: p<n> is the straight phrase for ball n, w<n> the witty one, n<n> the call itself,
and bingo is for a winner. A letter alone (p, w, n) means all of its missing clips.
After changing a phrase in src/data/pinoyCallouts.ts, update src/data/pronunciation.ts
and record its p<n> again.
"""
import json, math, os, subprocess, sys, time
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
CROWN = Path(os.environ.get('CROWN_PROJECT', Path.home() / 'crown-of-the-shattered-firmament'))
sys.path.insert(0, str(CROWN / 'tools'))
from voices import CAST_DIR, chosen, model, polish  # noqa: E402
from pitch import clarity, measure  # noqa: E402
import soundfile as sf  # noqa: E402
import torch  # noqa: E402

WHO = 'zephyr'
OUT = ROOT / 'public' / 'voice'
BANTER = 'Playful bingo host, charming and amused, relaxed low male voice with a smile, clear crisp diction'
WITTY = 'Friendly Filipino host calling people over with a smile, natural everyday conversation, unhurried, relaxed male voice, clear diction'
CALL = 'Friendly Filipino bingo host calling the number clearly to the crowd, confident relaxed male voice with a smile, clear crisp diction'
MOOD = {'p': BANTER, 'w': WITTY, 'n': CALL, 'b': CALL}

SCRIPT = """
import { PINOY_CALLOUTS } from './src/data/pinoyCallouts.ts';
import { SPOKEN_AS } from './src/data/pronunciation.ts';
import { WITTY_CALLOUTS } from './src/data/wittyCallouts.ts';
// Just the letter, then the number. Words before the letter ("Letra", "Sa letrang") blur into it.
const letters = ['B', 'I', 'En', 'G', 'O']; // a lone N is read as "N-S"
const ones = ',one,two,three,four,five,six,seven,eight,nine,ten,eleven,twelve,thirteen,fourteen,fifteen,sixteen,seventeen,eighteen,nineteen'.split(',');
const tens = ',,twenty,thirty,forty,fifty,sixty,seventy'.split(',');
// Words the voice reads better when spelled the way they sound.
const sounds = { jueteng: 'huweteng', 'Añejo': 'Anyeho', Traffic: 'Trapik', highway: 'haywey', "n'yo": 'nyo', "Sino'ng": 'Sinong', "sino'ng": 'sinong', "'yung": 'yung', "'yan": 'yan', "'yon": 'yon', "'yo": 'iyo', "'no": 'no' };
const respell = (text) => Object.entries(sounds).reduce((t, [from, to]) => t.replaceAll(from, to), text);
const out = {};
for (let n = 1; n <= 75; n++) {
  out['p' + n] = SPOKEN_AS[n] ?? PINOY_CALLOUTS[n];
  out['w' + n] = respell(WITTY_CALLOUTS[n]);
  out['n' + n] = letters[Math.floor((n - 1) / 15)] + '! ' + (n < 20 ? ones[n] : (tens[Math.floor(n / 10)] + ' ' + ones[n % 10]).trim()) + '!';
}
out.bingo = 'Bingo! May nanalo na! Congrats!';
console.log(JSON.stringify(out));
"""


def script():
    r = subprocess.run(['node', '--experimental-strip-types', '--no-warnings', '--input-type=module', '-e', SCRIPT],
                       cwd=ROOT, capture_output=True, check=True)
    return json.loads(r.stdout.decode('utf-8'))


def main(only):
    text = script()
    todo = [k for k in text if (k in only or (k[0] in only or not only) and not (OUT / f'{k}.mp3').exists())]
    print(len(todo), 'clips to record', flush=True)
    if not todo: return
    OUT.mkdir(parents=True, exist_ok=True)
    voice, m = chosen()[WHO], model()
    rate = m.tts_model.sample_rate
    for i, key in enumerate(todo):
        start, best = time.time(), None
        said = text[key].replace('"', '') + ('.' if key[0] == 'p' else '')
        for go in range(3):
            seed = voice['seed'] + (go + (5 if key in only else 0)) * 1009
            torch.manual_seed(seed)
            # A length limit, because a short line sometimes rambles on. About six steps make a second.
            wav = polish(m.generate(text=f'({MOOD[key[0]]}){said}', cfg_value=2.0, inference_timesteps=10, max_len=20 + len(said),
                                    reference_wav_path=str(CAST_DIR / f'{WHO}.wav')), rate, 'dialogue')
            secs = len(wav) / rate
            hz, pace, tone = measure(wav, rate)[0], len(said) / secs, clarity(wav, rate)[0]
            drift = 12 * math.log2(hz / voice['hz']) if hz else 0
            miss = max(0, drift - 8) + max(0, -4 - drift) + max(0, 5 - tone) * 0.8 + (0 if hz else 20)
            miss += max(0, pace - 22) + (max(0, 7 - pace) if len(said) > 14 else max(0, secs - 2.5) * 3) if key[0] in 'pw' else max(0, secs - 3) * 3
            if best is None or miss < best[0]: best = (miss, wav, secs)
            if miss < 2: break
        sf.write(OUT / f'{key}.mp3', best[1], rate, format='MP3')
        print(f"{i + 1}/{len(todo)} {key}: {best[2]:.1f} s, off {best[0]:.1f}, made in {time.time() - start:.0f} s | {said}", flush=True)


if __name__ == '__main__':
    main(set(sys.argv[1:]))
