#!/usr/bin/env python3
"""Cloud editorial assembly; original typography, no fake gameplay, no uploads."""
import argparse, datetime, hashlib, json, os, pathlib, re, subprocess, textwrap, wave
from zoneinfo import ZoneInfo
from piper import PiperVoice
from PIL import Image, ImageDraw, ImageFont
P=pathlib.Path
def run(args):
    x=subprocess.run(args,capture_output=True,text=True,timeout=180)
    if x.returncode: raise RuntimeError(x.stderr[-1800:])
    return x.stdout,x.stderr
def timestamp(s):
    m=round(s*1000); return f"{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}"
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    a=argparse.ArgumentParser(); a.add_argument('--self-test',action='store_true'); a.add_argument('--model',type=P,required=True); a.add_argument('--output',type=P,default=P('cloud-output')); args=a.parse_args()
    out=args.output; out.mkdir(parents=True,exist_ok=True)
    date=datetime.datetime.now(ZoneInfo('America/Sao_Paulo')).date().isoformat()
    r={'date':date,'mode':'self_test' if args.self_test else 'editorial_draft','status':'BLOCKED','upload_allowed':False,'visuals':'original motion typography, not gameplay','publication':'not_attempted'}
    try:
        if args.self_test:
            data={'channel':'Pixel Prosa','title':'Teste de produção neural','script':'Hoje vamos testar uma narração em português brasileiro, com legendas sincronizadas e cartões visuais. Cada trecho recebe sua própria duração, medida a partir do áudio gerado. Esta prévia técnica não é um vídeo editorial pronto. A publicação continua bloqueada até que a revisão humana e os direitos estejam confirmados.','sources':[]}
        else:
            path=P('cloud-studio/approved')/(date+'.json')
            if not path.is_file():
                r['reason']='No approved public script for this date'; return
            data=json.loads(path.read_text(encoding='utf-8'))
            if data.get('approved') is not True or data.get('public_source') is not True or data.get('date')!=date or data.get('channel')!='Pixel Prosa': raise ValueError('Approval/date/channel missing')
            if not isinstance(data.get('sources'),list) or not data['sources'] or any(not isinstance(x,str) or not x.startswith('https://') for x in data['sources']): raise ValueError('Source URLs required')
            if not 330<=len(data['script'].split())<=390: raise ValueError('Word count must be 330–390')
        card=args.model.parent/'MODEL_CARD'; content=card.read_text(encoding='utf-8')
        if 'lessac' in content.lower() or 'ryan' in content.lower() or 'rdh' not in content.lower() or 'cc0' not in content.lower(): raise ValueError('Voice training chain not verified: expected Cadu CC0/rdh revision')
        r['voice']={'name':'pt_BR-cadu-medium','model_sha256':sha(args.model),'model_card':content,'source':'https://huggingface.co/rhasspy/piper-voices','license_check':'CC0/rdh card; human rights review still required'}
        script=data['script'].strip(); r['words']=len(script.split()); r['title']=data['title']; r['sources']=data['sources']
        if len(script)>12000 or not script: raise ValueError('Invalid script')
        (out/'script.txt').write_text(script,encoding='utf-8')
        font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
        bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
        voice=PiperVoice.load(args.model)
        pieces=[]
        for s in re.split(r'(?<=[.!?])\s+',script):
            words=s.split()
            for i in range(0,len(words),16): pieces.append(' '.join(words[i:i+16]))
        work=out/'segments'; work.mkdir(exist_ok=True); timeline=[]; elapsed=0
        for i,s in enumerate(pieces):
            wav=work/f'{i:03}.wav'; png=work/f'{i:03}.png'; mp4=work/f'{i:03}.mp4'
            with wave.open(str(wav),'wb') as f: voice.synthesize_wav(s,f)
            with wave.open(str(wav),'rb') as f: duration=f.getnframes()/f.getframerate()
            if duration<=0: raise ValueError('Empty speech segment')
            image=Image.new('RGB',(1280,720),(15,25,43)); draw=ImageDraw.Draw(image)
            draw.rectangle((0,0,1280,14),fill=(46,192,185)); draw.text((70,58),'PIXEL PROSA  /  PRÉVIA',font=ImageFont.truetype(bold,30),fill=(46,192,185))
            draw.text((70,145),data['title'][:55],font=ImageFont.truetype(bold,39),fill='white')
            lines=textwrap.wrap(s,width=42); f=ImageFont.truetype(font,43)
            for j,line in enumerate(lines): draw.text((70,258+j*57),line,font=f,fill=(230,239,249))
            draw.rectangle((70,648,1210,657),fill=(46,59,80)); draw.rectangle((70,648,70+int(1140*(i+1)/len(pieces)),657),fill=(46,192,185))
            image.save(png)
            run(['ffmpeg','-nostdin','-y','-v','error','-loop','1','-framerate','24','-i',str(png),'-i',str(wav),'-vf','scale=1280:720,format=yuv420p','-c:v','libx264','-preset','ultrafast','-threads','2','-c:a','aac','-ar','48000','-ac','2','-shortest',str(mp4)])
            timeline.append({'text':s,'start':elapsed,'end':elapsed+duration}); elapsed+=duration
        concat=work/'concat.txt'; concat.write_text(''.join(f"file '{i:03}.mp4'\n" for i in range(len(pieces))))
        raw=out/'raw.mp4'; video=out/'preview.mp4'
        run(['ffmpeg','-nostdin','-y','-v','error','-f','concat','-safe','0','-i',str(concat),'-c','copy',str(raw)])
        # Measure the assembled track, then normalize with AAC overshoot headroom.
        _,measure=run(['ffmpeg','-nostdin','-hide_banner','-i',str(raw),'-map','0:a:0','-af','loudnorm=I=-15:TP=-2.5:LRA=11:print_format=json','-f','null','-'])
        stats=re.findall(r'\{\s*"input_i".*?\}',measure,re.S)
        if not stats: raise ValueError('First-pass loudness measurement missing')
        measured=json.loads(stats[-1])
        filt='loudnorm=I=-15:TP=-2.5:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true'.format(**measured)
        run(['ffmpeg','-nostdin','-y','-v','error','-i',str(raw),'-map','0:v:0','-map','0:a:0','-c:v','copy','-af',filt,'-c:a','aac','-b:a','192k','-ar','48000','-ac','2',str(video)])
        r['normalization']={'method':'two_pass','target_lufs':-15,'target_true_peak_dbtp':-2.5,'first_pass':measured,'final_peak_limit_dbtp':-1}
        run(['ffmpeg','-nostdin','-y','-v','error','-i',str(video),'-vn','-c:a','pcm_s16le',str(out/'narration.wav')])
        (out/'captions.srt').write_text('\n\n'.join(f"{i+1}\n{timestamp(x['start'])} --> {timestamp(x['end'])}\n{x['text']}" for i,x in enumerate(timeline))+'\n',encoding='utf-8')
        (out/'thumbnail.png').write_bytes((work/'000.png').read_bytes())
        (out/'rights.json').write_text(json.dumps({'voice':r['voice'],'visuals':'original generated cards; no third-party footage','sources':data['sources'],'review_required':True},ensure_ascii=False,indent=2))
        probe,_=run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(video)]); meta=json.loads(probe)
        r['duration']=float(meta['format']['duration']); r['segments']=len(pieces); r['streams']=[s['codec_type'] for s in meta['streams']]
        if not {'video','audio'}<=set(r['streams']): raise ValueError('Missing streams')
        _,log=run(['ffmpeg','-nostdin','-hide_banner','-i',str(video),'-map','0:a:0','-af','silencedetect=noise=-45dB:d=2,loudnorm=I=-15:TP=-1:LRA=11:print_format=json','-f','null','-'])
        m=re.findall(r'\{\s*"input_i".*?\}',log,re.S); r['audio']=json.loads(m[-1]); r['silences_seconds']=[float(x) for x in re.findall(r'silence_duration:\s*([0-9.]+)',log)]
        run(['ffmpeg','-nostdin','-v','error','-i',str(video),'-map','0:v:0','-map','0:a:0','-f','null','-']); r['decode']='passed'
        r['sha256']=sha(video); r['duration_target_met']=160<=r['duration']<=175
        if not (-18<=float(r['audio']['input_i'])<=-12 and float(r['audio']['input_tp'])<=-1) or r['silences_seconds']: raise ValueError('Audio QA failed')
        r['status']='TECHNICAL_TEST_PASSED' if args.self_test else 'REVIEW_REQUIRED'; r['remaining']=['listen to speech and verify subtitle timing','verify rights and sources','confirm editorial duration and real footage if needed','authorize exact channel before upload']
    except Exception as exc:
        r.update(status='BLOCKED',reason=str(exc)); raise
    finally:
        (out/'report.json').write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf-8'); print(json.dumps(r,ensure_ascii=False))
if __name__=='__main__': main()
