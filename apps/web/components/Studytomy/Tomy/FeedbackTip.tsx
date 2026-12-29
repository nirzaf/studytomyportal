import { feedbackPrompt } from './learning'

/** Only render inside an existing released, graded comment. No model or storage. */
export default function FeedbackTip({ comment }: { comment: string }) {
  return <details className="mt-2 text-sm">
    <summary className="cursor-pointer py-2 font-semibold">Tomy · How can I use this feedback?</summary>
    <p>{feedbackPrompt(comment)}</p>
  </details>
}
