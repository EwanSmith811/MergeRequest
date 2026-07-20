export function PixelAura({ className = '' }: { className?: string }) {
  return <span className={`pixel-aura ${className}`.trim()} aria-hidden="true">
    <span className="pixel-aura-glow"/>
    <span className="pixel-aura-core"/>
    <span className="pixel-aura-shine one"/>
    <span className="pixel-aura-shine two"/>
    <span className="pixel-aura-shine three"/>
  </span>;
}
