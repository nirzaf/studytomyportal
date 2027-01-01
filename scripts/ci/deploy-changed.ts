import { classify, compareRelease, discoverGraph } from './detect-changes'
const [target,before,after]=process.argv.slice(2)
const app=target==='portal'?'web':target==='practice-worker'?'practice':target
if(!['website','web','practice'].includes(app))throw Error('Unknown deployment target')
const release=target==='practice-worker'?'practice-worker':app as 'website'|'web'|'practice'
const diff=compareRelease(process.cwd(),before,after,release)
if(!diff.reliable)throw Error(diff.reason)
const plan=classify(diff.changes,discoverGraph(process.cwd()),diff.reliable,diff.reason)
if(!plan.reliable)throw Error(plan.reason)
console.log(plan.deploys.includes(app))
