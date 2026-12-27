/** Holds the space of a preview while its code arrives. */
export default function DemoLoading({ label }: { label: string }) {
  return (
    <div role="status" className="grid min-h-80 flex-1 place-items-center p-8 text-center text-[15px] text-navy-soft">
      <span>
        <span aria-hidden="true" className="mx-auto mb-3 block h-1.5 w-28 overflow-hidden rounded-full bg-navy/10">
          <span className="block h-full w-1/2 rounded-full bg-brand motion-safe:animate-pulse" />
        </span>
        {label}
      </span>
    </div>
  );
}
