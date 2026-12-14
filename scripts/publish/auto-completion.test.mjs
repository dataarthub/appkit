import test from 'node:test';
import assert from 'node:assert/strict';
import {automaticRunId} from './auto-completion.mjs';
const run={id:123,run_attempt:1,event:'release',status:'completed',conclusion:'success',path:'.github/workflows/publish.yml',head_sha:'a'.repeat(40),head_branch:'appkit-react-v0.2.1',repository:{full_name:'dataarthub/appkit'},head_repository:{full_name:'dataarthub/appkit'}};
const event={action:'completed',repository:{full_name:'dataarthub/appkit'},workflow_run:run};
test('automatic completion accepts only this repository successful release event, never its own dispatch',()=>{
 assert.equal(automaticRunId(event),'123');
 for(const patch of [{event:'workflow_dispatch'},{conclusion:'failure'},{status:'in_progress'},{path:'.github/workflows/other.yml'},{head_repository:{full_name:'fork/appkit'}},{id:'123'}]){
  assert.throws(()=>automaticRunId({...event,workflow_run:{...run,...patch}}));
 }
 assert.throws(()=>automaticRunId({...event,repository:{full_name:'fork/appkit'}}));
});
