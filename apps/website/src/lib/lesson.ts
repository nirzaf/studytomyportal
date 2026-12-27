export const choices = ['1/4', '2/4', '3/4'] as const;
export type Answer = (typeof choices)[number];
export const correct = (answer: Answer | null) => answer === '3/4';
export function feedback(answer: Answer | null) {
  if (!answer) return 'Count the spaces between the markers.';
  if (correct(answer)) return 'Exactly! The boat has crossed three of the four equal parts.';
  return answer === '1/4'
    ? 'One quarter is still ahead. Count the parts behind the boat.'
    : 'Two quarters is halfway. The boat has sailed one more part.';
}
