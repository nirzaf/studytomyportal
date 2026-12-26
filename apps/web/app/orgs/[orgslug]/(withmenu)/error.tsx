'use client' // Error components must be Client Components

import BoundaryError from '@components/Objects/StyledElements/Error/BoundaryError'

export default function Error({
  error,
  reset,
  retry,
}: {
  error: Error & { digest?: string }
  reset: () => void
  retry: () => void
}) {
  // Server errors carry a digest. Reset alone replays the failed server render.
  return <BoundaryError error={error} reset={error?.digest ? retry : reset} />
}
