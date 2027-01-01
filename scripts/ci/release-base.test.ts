import { expect,test } from 'bun:test'
import { interpretLive,liveBase,flightRevision } from './release-base'
const a='a'.repeat(40),b='b'.repeat(40)
test('website uses exact identity or independently verified legacy build mapping',()=>{
 expect(interpretLive('website',200,a,null).revision).toBe(a)
 expect(interpretLive('website',200,'iXZrQ1owzUzX1Yr3CQtoe',null).revision).toBe('4749b66bdae04eb9869f4059e05c787c79c639b9')
 expect(interpretLive('website',200,'HSWjzCcHm4azX3bbp46U8',null).revision).toBe('b930e957762d31194c6bb43b451796bb9eb8a681')
 expect(interpretLive('website',200,'4IgvNwU55oBjkNwuEOkkG',null).revision).toBe('0442387ed4829a413eaf6f31f9ca3671b2d6a3ae')
 expect(interpretLive('website',200,'random-old-build',null).verified).toBe(false)
})
test('Portal exact Flight and revision headers never mask a bad header or error',()=>{
 const fresh=Date.parse('2027-01-01T10:35:00Z')
 expect(interpretLive('web',200,null,null,fresh).verified).toBe(false)
 const revision='4749b66bdae04eb9869f4059e05c787c79c639b9'
 const html='<script>self.__next_f.push('+JSON.stringify([1,'0:'+JSON.stringify({P:null,b:revision,c:['','']})+'\n'])+')</script>'
 expect(interpretLive('web',200,null,html,fresh).revision).toBe(revision)
 expect(interpretLive('web',200,null,html,fresh).identity).toStartWith('sha256:')
 expect(flightRevision('<p>'+revision+'</p>')).toBeNull()
 const second='<script>self.__next_f.push('+JSON.stringify([1,'0:'+JSON.stringify({b:'a'.repeat(40)})+'\n'])+')</script>'
 expect(flightRevision(html+second)).toBeNull()
 expect(interpretLive('web',200,null,null,Date.parse('2027-01-03T00:00:00Z')).verified).toBe(false)
 expect(interpretLive('web',500,null,null,fresh).verified).toBe(false)
 expect(interpretLive('web',200,'invalid',null,fresh).verified).toBe(false)
 expect(interpretLive('web',200,b,null).revision).toBe(b)
})
test('practice and narration worker recognize actual restored or current revisions independently',()=>{
 expect(interpretLive('practice',200,a,b).revision).toBe(b)
 expect(interpretLive('practice-worker',200,null,a).revision).toBe(a)
 expect(interpretLive('practice-worker',404,null,a,Date.parse('2027-01-03T00:00:00Z')).verified).toBe(false)
 expect(interpretLive('practice-worker',404,null,null,Date.parse('2027-01-01T10:35:00Z')).method).toBe('attested-bootstrap')
 expect(interpretLive('practice',200,null,'local').verified).toBe(false)
 expect(interpretLive('practice',200,null,'0'.repeat(40)).verified).toBe(false)
})
test('network errors and cross-origin redirects fail closed',async()=>{
 expect((await liveBase('website',async()=>{throw Error('offline')})).verified).toBe(false)
 expect((await liveBase('website',async()=>new Response(null,{status:302,headers:{location:'https://example.org/'}}))).verified).toBe(false)
})
