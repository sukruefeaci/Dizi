#!/usr/bin/env python3
"""Bölüm sesini ElevenLabs Scribe ile yazıya döker (kalite kontrolü): python3 araclar/stt_kontrol.py bolum2"""
import json, os, ssl, subprocess, sys, urllib.request, uuid
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt') if os.path.exists('/root/.ccr/ca-bundle.crt') else None
b = sys.argv[1]
mp3 = f'/tmp/stt_{os.path.basename(b)}.mp3'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(b, 'bolum.mp4'), '-vn', '-ac', '1', '-b:a', '64k', mp3], check=True)
sinir = uuid.uuid4().hex
govde = b''
for k, v in [('model_id', 'scribe_v1'), ('language_code', 'tur'), ('tag_audio_events', 'false')]:
    govde += f'--{sinir}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
govde += f'--{sinir}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + open(mp3, 'rb').read() + f'\r\n--{sinir}--\r\n'.encode()
req = urllib.request.Request('https://api.elevenlabs.io/v1/speech-to-text', data=govde, headers={'xi-api-key': 'proxy', 'Content-Type': f'multipart/form-data; boundary={sinir}'})
d = json.load(urllib.request.urlopen(req, context=CTX, timeout=600))
print(d['text'])
