import test from 'node:test';
import assert from 'node:assert/strict';
import {commandsForPlan, executeCommands} from './commands.mjs';
const plan={packages:false,release:false,docs:false,agent:false,compatibility:false,tooling:[],stories:[]};
test('prose does not run browser, compatibility or unit tests; stories build before typechecking and use exact plan',()=>{
 const docs=commandsForPlan({...plan,docs:true},'/plan.json');
 assert.deepEqual(docs.map(x=>x.slice(2).join(' ')),['secrets:check','lint','build','check:docs']);
 const story=commandsForPlan({...plan,tooling:['storybook'],stories:['one.stories.tsx']},'/plan.json');
 assert.ok(story.findIndex(x=>x.includes('build')) < story.findIndex(x=>x.includes('check:storybook')));
 assert.deepEqual(story.at(-1),['node','scripts/verification/browser.mjs','--plan','/plan.json']);
 assert.deepEqual(commandsForPlan({...plan,docs:true},'/plan.json',true),[]);
});
test('a failing or signalled prerequisite stops all subsequent commands',()=>{
 const seen=[];
 assert.equal(executeCommands([['first'],['second'],['publish']],{run:command=>{seen.push(command);return {status:command==='second'?23:0};}}),23);
 assert.deepEqual(seen,['first','second']);
 assert.equal(executeCommands([['first'],['second']],{run:()=>({status:null,signal:'SIGTERM'})}),1);
 assert.throws(()=>executeCommands([['first']],{run:()=>({error:Error('spawn failed')})}),/spawn failed/);
});
test('browser checks use the selection-aware Turbo entry rather than an uncached runner',()=>{
 const commands=commandsForPlan({...plan,stories:['one.stories.tsx']},'/selection.json');
 assert.deepEqual(commands.at(-1),['node','scripts/verification/browser.mjs','--plan','/selection.json']);
});

test('package verification checks compiler-backed contracts on both Node lanes',()=>{
 for(const compatibility of [false,true]){
  const commands=commandsForPlan({...plan,packages:true},'/plan.json',compatibility);
  assert.ok(commands.some(command=>command.join(' ')==='bun run test:typescript-tooling'));
 }
});

test('image drift retains product, browser, compiler, agent and compatibility gates without repeating source-only tooling or docs',async()=>{
 const {environmentPlan}=await import('./commands.mjs');
 const selected=environmentPlan({sha:'a'.repeat(40),stories:['one.stories.tsx']});
 const primary=commandsForPlan(selected,'/plan.json').map(argv=>argv.join(' '));
 for(const command of ['bun run secrets:check','bun run lint','bun run turbo run build typecheck test','bun run test:typescript-tooling','bun run check:release','bun run test:agent-tooling','bun run check:react-core','bun run check:storybook','node scripts/verification/browser.mjs --plan /plan.json'])assert(primary.includes(command),command);
 assert(!primary.some(command=>/check:docs|test:publish-tooling|test:verification-tooling/.test(command)));
 assert.deepEqual(commandsForPlan(selected,'/plan.json',true),[['bun','run','turbo','run','build','typecheck','test'],['bun','run','test:typescript-tooling']]);
});
