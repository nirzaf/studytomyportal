import { classify, compare, discoverGraph } from './detect-changes'
const [target,before,after]=process.argv.slice(2)
const app=target==='portal'?'web':target==='practice-worker'?'practice':target
if(!['website','web','practice'].includes(app))throw Error('Unknown deployment target')
const diff=compare(process.cwd(),before,after)
if(!diff.reliable)throw Error(diff.reason)
const plan=classify(diff.changes,discoverGraph(process.cwd()),diff.reliable,diff.reason)
if(!plan.reliable)throw Error(plan.reason)
console.log(plan.deploys.includes(app))
