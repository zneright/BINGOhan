"""
Listens to the recorded caller with Whisper, on this computer, and lists clips
whose words or number did not come out right.

  ~/crown-voices/venv/Scripts/python tools/check_voices.py [ids...]
"""
import re, sys
from make_voices import OUT, script
from listen import match  # sets up the shared model folder

NUMBER = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
          'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17,
          'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70}


def numbers(text):
    digits = re.findall(r'\d+', text)
    return int(digits[-1]) if digits else sum(NUMBER.get(w, 0) for w in re.findall(r'[a-z]+', text.lower()))


SOUNDS = {'B': 'b|bi|be|bee', 'I': 'i|ay|ai|eye|aye', 'N': 'n|en|an', 'G': 'g|gi|ji|gee|jee|j', 'O': 'o|oh|ow'}


def letter_ok(n, text):
    """The right letter must come just before the number."""
    number = r'(?:\d|' + '|'.join(NUMBER) + ')'
    return re.search(rf"(?:^|[^a-z])(?:{SOUNDS['BINGO'[(n - 1) // 15]]})\W*{number}", text.lower()) is not None


def main(only):
    import librosa, torch
    from transformers import WhisperForConditionalGeneration, WhisperProcessor
    torch.set_num_threads(4)
    # The graphics card is much faster, when nothing is recording on it.
    fast = torch.cuda.is_available() and torch.cuda.mem_get_info()[0] > 1.5e9
    where, kind = ('cuda', torch.float16) if fast else ('cpu', torch.float32)
    name = 'openai/whisper-small'
    ears, m = WhisperProcessor.from_pretrained(name), WhisperForConditionalGeneration.from_pretrained(name, torch_dtype=kind).to(where).eval()
    bad = []
    for key, want in script().items():
        path = OUT / f'{key}.mp3'
        if (only and key not in only and key[0] not in only) or not path.exists(): continue
        wav, _ = librosa.load(path, sr=16000)
        x = ears(wav, sampling_rate=16000, return_tensors='pt', return_attention_mask=True)
        heard = []
        # Letters come through best in Tagalog, and some numbers only in English.
        for language in ('tl', 'en') if key[0] == 'n' else ('tl',):
            with torch.inference_mode():
                ids = m.generate(x.input_features.to(where, kind), attention_mask=x.attention_mask.to(where), language=language, task='transcribe', max_new_tokens=16 if key[0] == 'n' else 60)
            heard.append(ears.batch_decode(ids, skip_special_tokens=True)[0].strip())
        got = ' / '.join(heard)
        if key[0] == 'n':
            n = int(key[1:])
            ok = any(numbers(h) == n for h in heard) and any(letter_ok(n, h) for h in heard)
        else:
            ok = match(want, got) >= 0.6
        if not ok: bad.append(key)
        print(f"{'ok ' if ok else 'BAD'} {key} {len(wav) / 16000:.1f}s | {want} | {got}", flush=True)
    print('again:', *bad)


if __name__ == '__main__':
    main(set(sys.argv[1:]))
