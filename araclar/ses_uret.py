#!/usr/bin/env python3
"""ElevenLabs ile replikleri (kelime zamanlı), efektleri ve müziği üretir.
Kullanım: python3 araclar/ses_uret.py bolum1
Var olan dosyaları atlar; bir repliği yeniden üretmek için dosyasını silin.
"""
import base64, json, os, re, ssl, sys, urllib.request

CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt') if os.path.exists('/root/.ccr/ca-bundle.crt') else None
API = 'https://api.elevenlabs.io'
HDR = {'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'proxy'), 'Content-Type': 'application/json'}

SFX = {
    'korna': ('A car horn blaring loudly and tires screeching on wet asphalt at night, close and dramatic', 2.5),
    'whoosh': ('Fast cinematic whoosh transition swoosh', 1.0),
    'bildirim': ('Short modern smartphone notification chime, two soft high notes', 0.8),
    'kalabalik': ('Small excited crowd cheering and clapping on a city street, people shouting with joy', 4.0),
    'vurus': ('Deep cinematic boom hit with reverb tail, suspense ending sting', 2.5),
    'ortam': ('Quiet city street at night ambience, distant traffic, faint wind, occasional far dog bark', 20.0),
}
MUZIK = ('Tense mysterious lo-fi suspense underscore for a short drama series, soft pulsing synth bass, '
         'gentle ticking clock percussion, sparse piano notes, dark and curious mood, no vocals, steady loop', 60000)


def post(path, body, raw=False):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(), headers=HDR)
    with urllib.request.urlopen(req, context=CTX, timeout=300) as r:
        return r.read() if raw else json.load(r)


def kelimeler(al):
    """alignment -> [{w,start,end}], [etiket] kısımlarını atlar."""
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    out, cur, s0, e0, tag = [], '', None, None, False
    for c, s, e in zip(ch, st, en):
        if c == '[':
            tag = True
        if tag:
            if c == ']':
                tag = False
            continue
        if c.isspace():
            if cur.strip():
                out.append({'w': cur, 'start': s0, 'end': e0})
            cur, s0 = '', None
            continue
        if s0 is None:
            s0 = s
        cur += c
        e0 = e
    if cur.strip():
        out.append({'w': cur, 'start': s0, 'end': e0})
    # sadece noktalamadan oluşanları öncekine ekle
    temiz = []
    for w in out:
        if not re.search(r'\w', w['w']) and temiz:
            temiz[-1]['w'] += w['w']; temiz[-1]['end'] = w['end']
        else:
            temiz.append(w)
    return temiz


def main():
    bolum = sys.argv[1]
    sen = json.load(open(os.path.join(bolum, 'senaryo.json'), encoding='utf-8'))
    sd = os.path.join(bolum, 'ses'); os.makedirs(sd, exist_ok=True)
    zam = {}
    zp = os.path.join(sd, 'replikler.json')
    if os.path.exists(zp):
        zam = json.load(open(zp, encoding='utf-8'))
    for a in sen['akis']:
        if a['tip'] != 'replik':
            continue
        f = os.path.join(sd, a['id'] + '.mp3')
        if os.path.exists(f) and a['id'] in zam:
            continue
        body = {'text': a['metin'], 'model_id': 'eleven_v4', 'language_code': 'tr',
                'voice_settings': {'stability': 0.4, 'similarity_boost': 0.8, 'style': 0.45, 'use_speaker_boost': True}}
        d = post(f"/v1/text-to-speech/{sen['sesler'][a['kim']]}/with-timestamps?output_format=mp3_44100_128", body)
        open(f, 'wb').write(base64.b64decode(d['audio_base64']))
        zam[a['id']] = kelimeler(d['alignment'])
        print(a['id'], ' '.join(w['w'] for w in zam[a['id']]))
        json.dump(zam, open(zp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for ad, (txt, sure) in SFX.items():
        f = os.path.join(sd, f'sfx_{ad}.mp3')
        if not os.path.exists(f):
            open(f, 'wb').write(post('/v1/sound-generation', {'text': txt, 'duration_seconds': sure, 'prompt_influence': 0.5}, raw=True))
            print('sfx', ad)
    f = os.path.join(sd, 'muzik.mp3')
    if not os.path.exists(f):
        try:
            open(f, 'wb').write(post('/v1/music', {'prompt': MUZIK[0], 'music_length_ms': MUZIK[1]}, raw=True))
            print('muzik ok')
        except urllib.error.HTTPError as e:
            print('muzik hata', e.code, e.read()[:300])


if __name__ == '__main__':
    main()
