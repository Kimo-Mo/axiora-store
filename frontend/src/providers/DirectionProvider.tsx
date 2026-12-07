'use client';

import * as React from 'react';
import { Direction } from 'radix-ui';

export function DirectionProvider({
  dir,
  children,
}: React.ComponentProps<typeof Direction.Provider>) {
  return <Direction.Provider dir={dir}>{children}</Direction.Provider>;
}
