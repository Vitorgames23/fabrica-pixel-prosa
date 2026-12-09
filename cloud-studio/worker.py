#!/usr/bin/env python3
"""Cloud draft renderer; no account tokens, no uploads, no fabricated gameplay."""
import argparse, datetime, json, pathlib, re, subprocess, wave, hashlib
from zoneinfo import ZoneInfo
from regra_repeticao import conferir_roteiro
def run(args):
    p=subprocess.run(args,capture_output=True,text=True,timeout=180)
    if p.returncode: raise RuntimeError(p.stderr[-1500:])
    return p.stdout,p.stderr
def main():
    p=argparse.ArgumentParser(); p.add_argument('--input',type=pathlib.Path); p.add_argument('--output',type=pathlib.Path,default=pathlib.Path('cloud-output')); p.add_argument('--self-test',action='store_true'); p.add_argument('--fonte-antirrepeticao',nargs=3,action='append',default=[]); a=p.parse_args()
    date=datetime.datetime.now(ZoneInfo('America/Sao_Paulo')).date().isoformat(); out=a.output; out.mkdir(parents=True,exist_ok=True)
    report={'date':date,'mode':'self_test' if a.self_test else 'draft','upload_allowed':False,'publication':'not_attempted','visuals':'static technical preview; no gameplay','voice':'eSpeak PT-BR synthetic draft; review required'}
    try:
        if a.self_test:
            script='Este é um teste técnico de narração da fábrica. O vídeo é apenas uma prévia, não uma produção editorial.'
        else:
            src=a.input or pathlib.Path('cloud-studio/approved')/(date+'.json')
            if not src.is_file():
                report.update(status='BLOCKED',reason='No approved public script for this date'); return
            data=json.loads(src.read_text(encoding='utf-8'))
            if data.get('approved') is not True or data.get('date')!=date or data.get('channel')!='Pixel Prosa' or data.get('public_source') is not True: raise ValueError('Missing explicit draft approval/date/channel/public-source flag')
            script=data['script'].strip(); n=len(script.split()); report['words']=n
            if not 330<=n<=390: raise ValueError('Expected 330–390 words')
        if len(script)>12000 or not script: raise ValueError('Invalid script')
        if not a.self_test:
            report['antirrepeticao']=conferir_roteiro(data,script,a.fonte_antirrepeticao)
        txt=out/'script.txt'; txt.write_text(script,encoding='utf-8'); wav=out/'narration.wav'; mp4=out/'preview.mp4'
        run(['espeak','-v','pt-br','-s','155','-f',str(txt),'-w',str(wav)])
        with wave.open(str(wav),'rb') as w: report['narration_seconds']=round(w.getnframes()/w.getframerate(),3)
        run(['ffmpeg','-nostdin','-y','-v','error','-f','lavfi','-i','color=c=0x15233d:s=1280x720:r=24','-i',str(wav),'-vf',"drawtext=text='PREVIA TECNICA - NAO PUBLICAR':fontcolor=white:fontsize=42:x=(w-tw)/2:y=(h-th)/2",'-af','loudnorm=I=-15:TP=-1:LRA=11','-c:v','libx264','-preset','ultrafast','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-ac','2','-shortest',str(mp4)])
        probe,_=run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(mp4)]); d=json.loads(probe); report['streams']=[s['codec_type'] for s in d['streams']]; report['duration']=float(d['format']['duration'])
        if not {'video','audio'}<=set(report['streams']): raise RuntimeError('Missing audio/video')
        _,log=run(['ffmpeg','-nostdin','-hide_banner','-i',str(mp4),'-map','0:a:0','-af','silencedetect=noise=-45dB:d=2,loudnorm=I=-15:TP=-1:LRA=11:print_format=json','-f','null','-']); m=re.findall(r'\{\s*"input_i".*?\}',log,re.S)
        if not m: raise RuntimeError('Audio metrics missing')
        report['audio']=json.loads(m[-1]); report['silences_seconds']=[float(x) for x in re.findall(r'silence_duration:\s*([0-9.]+)',log)]
        run(['ffmpeg','-nostdin','-v','error','-i',str(mp4),'-map','0:v:0','-map','0:a:0','-f','null','-']); report['decode']='passed'; report['sha256']=hashlib.sha256(mp4.read_bytes()).hexdigest()
        loud=float(report['audio']['input_i']); peak=float(report['audio']['input_tp'])
        if not (-18<=loud<=-12 and peak<=-1) or report['silences_seconds']: raise RuntimeError('Audio outside technical draft criteria')
        report['status']='TECHNICAL_TEST_PASSED' if a.self_test else 'REVIEW_REQUIRED'; report['remaining']=['natural voice review','visual production','rights','channel and upload authorization']
    except Exception as exc:
        report.update(status='BLOCKED',reason=str(exc)); raise
    finally:
        (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8'); print(json.dumps(report,ensure_ascii=False))
if __name__=='__main__': main()
