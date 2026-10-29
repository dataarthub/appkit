import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {parse} from 'yaml';
test('human approval owns no auxiliary workflow or polling runner; manual completion retains original producer',()=>{
 const adapter=JSON.parse(readFileSync('.github/workflow-adapter.json')),project=JSON.parse(readFileSync(adapter.project));
 assert(adapter.retiredWorkflows.includes('.github/workflows/complete-approved.yml'));
 assert.equal(project.complete,undefined);assert.equal(existsSync('.github/workflows/complete-approved.yml'),false);
 assert.equal(existsSync('scripts/publish/await-approval.mjs'),false);
 const workflow=parse(readFileSync('.github/workflows/publish.yml','utf8'));
 assert.equal(workflow.on.workflow_dispatch.inputs.staged_run.type,'string');
 assert.equal(workflow.jobs.complete.needs,'resolve');
 assert.equal(workflow.jobs.complete.steps.find(step=>step.uses?.startsWith('actions/download-artifact@')).with['run-id'],'${{ inputs.staged_run }}');
 const publisher=readFileSync('scripts/publish/publish.mjs','utf8');
 assert.match(publisher,/manually on main with staged_run/);assert.doesNotMatch(publisher,/observer|30 minutes/);
});
