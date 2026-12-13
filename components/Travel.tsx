// An empty spacer between two stops. It has no height until the 3D world mounts, then it carries the camera's travel scroll.
export function Travel({ index }: { index: number }) {
  return <div aria-hidden="true" data-travel={index} />;
}
