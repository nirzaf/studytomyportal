import styles from './feedback.module.css';

/** Writes 1/2 the way it is written by hand and ___ as a gap to fill. */
export default function QuestionText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\d+\/\d+|_{3})/).map((part, i) => {
        const fraction = /^(\d+)\/(\d+)$/.exec(part);
        if (fraction) {
          return (
            <span key={i} role="img" aria-label={`${fraction[1]} over ${fraction[2]}`} className={styles.fraction}>
              <span aria-hidden="true">{fraction[1]}</span>
              <span aria-hidden="true">{fraction[2]}</span>
            </span>
          );
        }
        if (part === '___') return <span key={i} className={styles.blank}><span className="sr-only">blank</span></span>;
        return part;
      })}
    </>
  );
}
