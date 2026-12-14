import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered to verify Error Boundary.');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Trigger Error
    </button>
  );
}
