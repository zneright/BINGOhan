"""
Records several takes of a clip and keeps the clearest one, on this computer.
Whisper scores how well each take fits the exact words, so a stutter, a wrong letter,
or a stretched word loses. It cannot judge which syllable is stressed: use your ears.

  ~/crown-voices/venv/Scripts/python tools/best_takes.py <takes folder> <takes> <ids or letters...>

Takes already in the folder are kept, so a stopped run can go on where it was.
"""
import gc, re, sys, time
from pathlib import Path
import make_voices as mv
from check_voices import SOUNDS, letter_ok, numbers

import librosa
import soundfile as sf
import torch


def record(folder, takes, text):
    todo = [(k, t) for k in text for t in range(takes) if not (folder / f'{k}-{t}.wav').exists()]
    if not todo: return
    voice, m = mv.chosen()[mv.WHO], mv.model()
    rate = m.tts_model.sample_rate
    start = time.time()
    for i, (key, take) in enumerate(todo):
        said = text[key].replace('"', '') + ('.' if key[0] == 'p' else '')
        began = time.time()
        torch.manual_seed(voice['seed'] + 7001 + take * 1009)
        wav = mv.polish(m.generate(text=f'({mv.MOOD[key[0]]}){said}', cfg_value=2.0, inference_timesteps=10, max_len=20 + len(said),
                                   reference_wav_path=str(mv.CAST_DIR / f'{mv.WHO}.wav')), rate, 'dialogue')
        sf.write(folder / f'{key}-{take}.wav', wav, rate)
        print(f'TAKE {i + 1}/{len(todo)} {key}-{take} {len(wav) / rate:.1f}s, {time.time() - start:.0f} s so far', flush=True)
        # A take needs about 7 seconds. Far longer means another program needs the graphics card.
        if i and time.time() - began > 90: sys.exit(75)
    del m
    gc.collect()
    torch.cuda.empty_cache()


def judge(folder, takes, text):
    import listen  # noqa: F401  sets up the shared model folder
    from transformers import WhisperForConditionalGeneration, WhisperProcessor
    name = 'openai/whisper-small'
    ears = WhisperProcessor.from_pretrained(name)
    m = WhisperForConditionalGeneration.from_pretrained(name, torch_dtype=torch.float16).cuda().eval()
    weak = []
    for key, said in text.items():
        call = key[0] == 'n'
        n = int(key[1:]) if key[1:].isdigit() else 0
        wants = [f"{'BINGO'[(n - 1) // 15]}, {n}.", f"{'BINGO'[(n - 1) // 15]}{n}", *([f'Aye! {n}!', f'Ay, {n}!'] if 16 <= n <= 30 else [])] if call else [said, said + '!']
        rows = []
        for t in range(takes):
            wav, _ = librosa.load(folder / f'{key}-{t}.wav', sr=16000)
            x = ears(wav, sampling_rate=16000, return_tensors='pt').input_features.half().cuda()
            fit, heard = [], []
            for language in ('en', 'tl') if call else ('tl',):
                ears.tokenizer.set_prefix_tokens(language=language, task='transcribe', predict_timestamps=False)
                with torch.inference_mode():
                    for want in wants:
                        ids = torch.tensor([ears.tokenizer(want).input_ids]).cuda()
                        logits = m(x, decoder_input_ids=ids[:, :-1]).logits[0, 3:].float()
                        fit.append(torch.nn.functional.cross_entropy(logits, ids[0, 4:]).item())
                    got = m.generate(x, language=language, task='transcribe', max_new_tokens=16 if call else 50)
                heard.append(ears.batch_decode(got, skip_special_tokens=True)[0].strip())
            secs = len(wav) / 16000
            score = min(fit)
            # A call must be the letter and the number, with nothing before them.
            if call:
                clean = [h for h in heard if numbers(h) == n and letter_ok(n, h)]
                score += 0 if clean else 3
                score += 0 if any(re.match(rf"\W*(?:{SOUNDS['BINGO'[(n - 1) // 15]]})\W*(?:\d|[a-z]+)", h, re.I) for h in clean) else 1
                score += max(0, secs - 3) * 2
            else:
                score += max(0, secs - 0.9 - len(said) / 9) * 1.5
            rows.append((score, t, secs, ' / '.join(heard)))
        rows.sort()
        score, t, secs, heard = rows[0]
        wav, rate = sf.read(folder / f'{key}-{t}.wav')
        sf.write(mv.OUT / f'{key}.mp3', wav, rate, format='MP3')
        if score > 3.2: weak.append(key)
        print(f"{'ok  ' if score <= 3.2 else 'WEAK'} {key} take {t} score {score:.2f} (others {' '.join(f'{r[0]:.1f}' for r in rows[1:])}) {secs:.1f}s | {said} | {heard}", flush=True)
    print('weak:', *weak)


if __name__ == '__main__':
    folder, takes, only = Path(sys.argv[1]), int(sys.argv[2]), set(sys.argv[3:])
    folder.mkdir(parents=True, exist_ok=True)
    text = {k: v for k, v in mv.script().items() if k in only or k[0] in only}
    record(folder, takes, text)
    judge(folder, takes, text)
