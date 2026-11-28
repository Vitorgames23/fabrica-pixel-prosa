import json
from pathlib import Path
from urllib.parse import urlparse
def validate(data,date):
    if data.get('approved') is not True or data.get('privacy')!='private' or data.get('date')!=date or data.get('channel')!='Pixel Prosa':
        raise ValueError('Approved private editorial input required')
    kind=data.get('format')
    if kind not in ('teoria','misterio','gameplay'): raise ValueError('Unknown editorial format')
    title=data.get('title','')
    if not isinstance(title,str) or not 1<=len(title)<=100: raise ValueError('Title required')
    if not 330<=len(data.get('script','').split())<=390: raise ValueError('330–390 words required')
    short_title=data.get('short_title','')
    short_script=data.get('short_script','')
    if not isinstance(short_title,str) or not 1<=len(short_title)<=100: raise ValueError('Short title required')
    if not isinstance(short_script,str) or not 75<=len(short_script.split())<=120: raise ValueError('Short needs 75–120 words')
    sources=data.get('sources')
    if not isinstance(sources,list) or not sources or any(not isinstance(x,str) or urlparse(x).scheme!='https' or not urlparse(x).hostname for x in sources): raise ValueError('Source URLs required')
    if kind=='gameplay': raise ValueError('Real recorded footage required; text cards are not gameplay')
    for key in ('confirmed_facts','hypotheses'):
        claims=data.get(key)
        if not isinstance(claims,list) or not claims or any(not isinstance(x,str) or not x.strip() for x in claims): raise ValueError('Separate confirmed facts from hypotheses')
    return kind
def handoff(out,data,report):
    if report.get('status')!='REVIEW_REQUIRED': return
    manifest=dict(channel='@pixel-prosa',format=data['format'],title=data['title'],variant=report['variant'],duration_target_met=report['duration_target_met'],description=data.get('description',''),privacy='private',delivery='vidIQ authenticated import or owner Studio upload',state='AWAITING_HUMAN_REVIEW',media='preview.mp4',sha256=report['sha256'],qa='report.json',publish_allowed=False)
    (Path(out)/'handoff.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
