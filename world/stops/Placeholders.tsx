// Mounts the grey placeholder for each stop that has one (Output has none: its camera frames the whole loop).
import { InputPlaceholder } from './input/Placeholder';
import { EmbeddingPlaceholder } from './embedding/Placeholder';
import { TracesPlaceholder } from './traces/Placeholder';
import { LossPlaceholder } from './loss/Placeholder';
import { ToolsPlaceholder } from './tools/Placeholder';

export function Placeholders() {
  return (
    <>
      <InputPlaceholder />
      <EmbeddingPlaceholder />
      <TracesPlaceholder />
      <LossPlaceholder />
      <ToolsPlaceholder />
    </>
  );
}
