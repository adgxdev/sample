/**
 * Shared ambient backdrop for the whole public site.
 *
 * Anchored to the top of the (marketing) layout and painted behind all content,
 * this provides ONE seamless aurora glow + faint grid mesh for every page.
 * Previously each hero painted its own `overflow-hidden` aurora/grid block, so
 * interior pages showed a hard-clipped, "boxed" gradient that didn't blend with
 * the page background at the seam where the hero ended. Centralising it here —
 * with a radial mask that fades the mesh out before the backdrop ends — means
 * the gradient/mesh reads identically on the landing page and every interior
 * page, with no visible cut-off.
 *
 * Purely decorative: pointer-events-none + aria-hidden, sits at -z-10 beneath
 * the (fixed) navbar and page content, over the body's base background color.
 */
export function MarketingBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[820px] overflow-hidden"
    >
      {/* Aurora glow — anchored near the top so it sits behind every hero. */}
      <div className="absolute left-1/2 top-[-120px] h-[560px] w-[920px] -translate-x-1/2 rounded-full bg-aurora opacity-[0.45] blur-3xl" />
      {/* Faint grid mesh, masked to fade toward the bottom + edges (no seam). */}
      <div className="absolute inset-0 bg-grid-faint opacity-50 [mask-image:radial-gradient(ellipse_90%_70%_at_50%_0%,black_20%,transparent_72%)]" />
    </div>
  );
}
