import { useState } from 'react';
import { plans, subjects } from '@/content/marketing';
import { destination } from '@/config/portal';
import { practiceLink } from '../../../../web/components/Studytomy/Tomy/runtime/core';

const roles = {
  Student: 'Start with a subject. Try a sample here, then practise one skill without signing in.',
  Parent: 'Try the learning path together. The visit summary shows only what you tried on this page. Inside the Portal, review progress together.',
  Teacher: 'Try a sample task. Compare its feedback and model answer with the learning objective you have in mind.',
};
const boards = ['Sri Lankan National Curriculum', 'Pearson Edexcel', 'Cambridge International'];
const samples = [
  ['English', '#activities', subjects[0].sample],
  ['Maths', '#lesson', subjects[1].sample],
  ['Science', '#labs', subjects[2].sample],
] as const;

export default function Discover() {
  const [role, choose] = useState<keyof typeof roles>('Student');
  const [board, select] = useState('');
  const [plan, compare] = useState(0);
  return <div>
    <details>
      <summary>Find my curriculum</summary>
      <div role="group" aria-label="Who’s exploring?">
        {(Object.keys(roles) as Array<keyof typeof roles>).map(name =>
          <button type="button" key={name} aria-pressed={role === name} onClick={() => choose(name)}>{name}</button>)}
      </div>
      <p role="status">{roles[role]}</p>
      {role === 'Parent' && <a href="#paths">Follow a sample learning path</a>}
      {role === 'Teacher' && <a href="#assignments">See the sample assignment</a>}
      <div role="group" aria-label="Curriculum">
        {boards.map(name => <button key={name} type="button" aria-pressed={board === name} onClick={() => select(name)}>{name}</button>)}
      </div>
      {board && <p role="status">Look for {board} and your grade in the catalogue. Availability varies. These samples demonstrate the subjects.</p>}
      <a href={destination('courses')} referrerPolicy="no-referrer">Browse the Portal catalogue</a>
      {samples.map(([name, href, sample]) => <a key={name} href={href}>{name} · {sample}</a>)}
    </details>
    <details>
      <summary>Compare plans</summary>
      <div role="group" aria-label="Plan">
        {plans.map(({name}, i) => <button type="button" key={name} aria-pressed={plan === i} onClick={() => compare(i)}>{name}</button>)}
      </div>
      <p role="status"><strong>LKR {plans[plan].price} per month. </strong>{plans[plan].detail}</p>
      <a href="#plans">See all plans</a>
    </details>
    <details>
      <summary>Start free practice</summary>
      <p>Try these on Studytomy Practice without an account. Sign in there if you want to sync progress.</p>
      <a href={practiceLink('fractions')} referrerPolicy="no-referrer">Practise equivalent fractions</a>
      <a href={practiceLink('bridge')} referrerPolicy="no-referrer">Play a learning game · Plank Bridge</a>
      <a href={practiceLink('daily')} referrerPolicy="no-referrer">Today’s challenge</a>
    </details>
  </div>;
}
