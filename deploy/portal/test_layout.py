"""Isolated fake-Docker tests of fixed Compose ordering and rollback safety."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

SCRIPT = Path(__file__).with_name('deploy.sh')
DOCKER = r'''#!/usr/bin/env python3
import json,os,sys
from pathlib import Path
root=Path(os.environ['FIXTURE'])
state_file=root/'docker-state.json'
state=json.loads(state_file.read_text())
args=sys.argv[1:]
with (root/'calls').open('a') as log:log.write(' '.join(args)+'\n')
def save():state_file.write_text(json.dumps(state))
def value(template,item):
 if '.Id' in template or '{{.Image}}' in template:return item['image']
 if 'org.opencontainers.image.revision' in template:return item['revision']
 if 'State.Health' in template:return 'unhealthy' if state['tag']==os.environ.get('FAIL_TAG') else 'healthy'
 if 'com.docker.compose.project.working_dir' in template:return str(root)
 if 'com.docker.compose.project.config_files' in template:return str(root/'compose.yaml')+','+str(root/'compose.override.yaml')+(','+str(root/'compose.studytomy-release.yaml') if state['overlay'] else '')
 if 'com.docker.compose.project' in template:return 'studytomy'
 if 'com.docker.compose.service' in template:return 'portal'
 return state['tag']
if args[:2]==['compose','version']:print('v2');sys.exit(0)
if args[0]=='compose':
 expected=['-p','studytomy','-f','compose.yaml','-f','compose.override.yaml']
 if args[1:7]!=expected:sys.exit(91)
 if 'config' in args and '--services' in args:print('portal')
 elif 'ps' in args:print('container')
 elif 'up' in args:
  if '--pull' not in args or 'never' not in args or '--no-build' not in args:sys.exit(92)
  lines=(root/'compose.studytomy-release.yaml').read_text().splitlines()
  tag=next(x.split('image: ',1)[1] for x in lines if 'image: ' in x)
  if tag not in state['images']:sys.exit(93)
  state['tag']=tag;state['overlay']=True;save()
 else:sys.exit(94)
 sys.exit(0)
if args[0]=='inspect':print(value(args[2],state['images'][state['tag']]));sys.exit(0)
if args[:2]==['image','inspect']:
 tag=args[-1]
 if tag not in state['images']:sys.exit(1)
 if '--format' in args:print(value(args[3],state['images'][tag]))
 else:print('[]')
 sys.exit(0)
if args[:2]==['image','tag']:
 image,tag=args[2:];item=next((v for v in state['images'].values() if v['image']==image),None)
 if not item:sys.exit(95)
 state['images'][tag]=item;save();sys.exit(0)
sys.exit(96)
'''

class LayoutTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.root=Path(self.tmp.name)
        self.bin=self.root/'bin';self.bin.mkdir()
        docker=self.bin/'docker';docker.write_text(DOCKER);docker.chmod(0o755)
        self.base='services:\n  portal:\n    image: existing-site-image\n'
        self.site='services:\n  portal:\n    volumes: []\n    environment: []\n'
        (self.root/'compose.yaml').write_text(self.base)
        (self.root/'compose.override.yaml').write_text(self.site)
        self.state=self.root/'.studytomy-deploy'; self.points=self.state/'rollback-points';self.points.mkdir(parents=True)
        self.tags={};self.names={};images={}
        for c in 'abc':
            rev=c*40;image='sha256:'+c*64;tag=f'studytomy-portal-recovery:sha-{rev}-{c*16}'
            name=f'{rev}-{c*16}.fixture';self.tags[c]=tag;self.names[c]=name;images[tag]={'revision':rev,'image':image}
            if c!='a':
                point=self.points/name;point.mkdir()
                for file,value in [('revision',rev),('image-id',image),('recovery-tag',tag),('verified-at','fixture')]: (point/file).write_text(value+'\n')
        (self.state/'rollback.previous').write_text(self.names['b']+'\n')
        (self.state/'rollback.previous2').write_text(self.names['c']+'\n')
        (self.root/'docker-state.json').write_text(json.dumps({'tag':self.tags['a'],'images':images,'overlay':False}))

    def tearDown(self):self.tmp.cleanup()

    def command(self,*args,fail_tag=None):
        env={**os.environ,'PATH':str(self.bin)+':'+os.environ['PATH'],'FIXTURE':str(self.root),'STUDYTOMY_HEALTH_TIMEOUT_SECONDS':'1'}
        if fail_tag:env['FAIL_TAG']=fail_tag
        return subprocess.run(['bash',str(SCRIPT),args[0],'--dir',str(self.root),'--service','portal',*args[1:]],env=env,text=True,capture_output=True,timeout=15)

    def assert_originals(self):
        self.assertEqual((self.root/'compose.yaml').read_text(),self.base)
        self.assertEqual((self.root/'compose.override.yaml').read_text(),self.site)

    def test_explicit_second_rollback_preserves_original_compose_and_other_point(self):
        result=self.command('rollback','--rollback-point','previous2')
        self.assertEqual(result.returncode,0,result.stdout+result.stderr)
        self.assertIn('ROLLBACK_REVISION='+'c'*40,result.stdout)
        self.assert_originals()
        self.assertIn(self.tags['c'],(self.root/'compose.studytomy-release.yaml').read_text())
        self.assertEqual((self.state/'rollback.previous2').read_text().strip(),self.names['b'])
        self.assertTrue((self.points/self.names['c']).is_dir())

    def test_unhealthy_rollback_restores_current_and_keeps_slots(self):
        result=self.command('rollback','--rollback-point','previous',fail_tag=self.tags['b'])
        self.assertNotEqual(result.returncode,0)
        self.assertIn('original image restored',result.stderr)
        self.assert_originals()
        self.assertEqual(json.loads((self.root/'docker-state.json').read_text())['tag'],self.tags['a'])
        self.assertEqual((self.state/'rollback.previous').read_text().strip(),self.names['b'])
        self.assertEqual((self.state/'rollback.previous2').read_text().strip(),self.names['c'])

    def test_missing_second_point_and_mismatched_previous_fail_before_mutation(self):
        previous2=self.state/'rollback.previous2';previous2.unlink()
        result=self.command('rollback')
        self.assertNotEqual(result.returncode,0)
        self.assertNotIn(' up ',(self.root/'calls').read_text())
        previous2.write_text(self.names['c']+'\n')
        result=self.command('deploy','--image','ghcr.io/nirzaf/studytomyportal@sha256:'+'e'*64,'--revision','d'*40,'--expected-revision','b'*40,'--expected-identity','b'*40)
        self.assertNotEqual(result.returncode,0)
        self.assertIn('revision changed',result.stderr)
        self.assertNotIn(' login ',(self.root/'calls').read_text())
        self.assert_originals()

if __name__=='__main__':unittest.main()
