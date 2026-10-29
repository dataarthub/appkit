import {releaseTarget} from './contract.mjs';

export function automaticRunId(event) {
  const run=event?.workflow_run;
  if (event?.action !== 'completed' || event.repository?.full_name !== 'dataarthub/appkit' ||
      run?.repository?.full_name !== 'dataarthub/appkit' || run.head_repository?.full_name !== 'dataarthub/appkit' ||
      run.event !== 'release' || run.path !== '.github/workflows/publish.yml' || run.status !== 'completed' ||
      run.conclusion !== 'success' || !Number.isSafeInteger(run.id) || run.id < 1 ||
      !Number.isSafeInteger(run.run_attempt) || run.run_attempt < 1 || !/^[a-f0-9]{40}$/.test(run.head_sha ?? '')) {
    throw Error('Automatic completion requires the original successful release run');
  }
  releaseTarget(run.head_branch);
  return String(run.id);
}
