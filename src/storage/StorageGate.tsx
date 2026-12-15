import type { ReactNode } from 'react';
import type { CloudInventory } from './cloudInventory';
export type GateProps = { children: (cloud?: CloudInventory, choose?: () => void) => ReactNode };
// Native stays local. Metro selects StorageGate.web.tsx on Web.
export function StorageGate({ children }: GateProps) {
  return <>{children()}</>;
}
