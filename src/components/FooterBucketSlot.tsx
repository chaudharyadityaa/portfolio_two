import { usePitEligible } from '../hooks/usePitEligible.ts'

/**
 * Empty space at the end of the page. The paint bucket from the hero (drawn by the fixed paint
 * canvas) falls down while you scroll and lands here, so this only reserves room and shows captions.
 */
export default function FooterBucketSlot() {
  const canSpin = usePitEligible()

  return (
    <div id="footer-bucket-slot" className="relative h-[22rem] w-full" aria-hidden="true">
      <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-6xl items-end justify-between px-5 pb-4">
        <p className="font-mono text-xs tracking-[0.2em] text-mist-500 uppercase">
          Out of paint. Thanks for scrolling.
        </p>
        {canSpin && (
          <p className="font-mono text-xs tracking-[0.2em] text-mist-500 uppercase">
            Drag the bucket to spin it
          </p>
        )}
      </div>
    </div>
  )
}