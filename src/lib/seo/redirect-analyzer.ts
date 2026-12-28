import { normalizeRedirectPath } from "@/lib/db/technical-seo";
import type {
  RedirectAnalysisSummary,
  RedirectChainInfo,
  RedirectConflictInfo,
  RedirectLoopInfo,
  RedirectRule,
} from "@/lib/types";

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/**
 * Checks whether adding or updating `candidate` creates a self-loop or multi-hop cycle.
 */
export function detectRedirectLoop(
  existingRules: RedirectRule[],
  candidate: { id?: string; sourcePath: string; targetUrl: string; isActive?: boolean },
): RedirectLoopInfo | null {
  if (candidate.isActive === false) return null;

  const source = normalizeRedirectPath(candidate.sourcePath);
  const target = normalizeRedirectPath(candidate.targetUrl);

  if (source === target) {
    return { redirectId: candidate.id, cycle: [source, target] };
  }
  if (isExternalUrl(target)) {
    return null;
  }

  // Build adjacency map for all active rules with candidate overlaid
  const nextMap = new Map<string, string>();
  for (const r of existingRules) {
    if (!r.isActive || (candidate.id && r.id === candidate.id)) continue;
    nextMap.set(normalizeRedirectPath(r.sourcePath), normalizeRedirectPath(r.targetUrl));
  }
  nextMap.set(source, target);

  const visited = new Set<string>([source]);
  const trail: string[] = [source];
  let curr = target;

  while (curr && !isExternalUrl(curr)) {
    trail.push(curr);
    if (visited.has(curr)) {
      const cycleStart = trail.indexOf(curr);
      return {
        redirectId: candidate.id,
        cycle: trail.slice(cycleStart),
      };
    }
    visited.add(curr);
    const next = nextMap.get(curr);
    if (!next) break;
    curr = next;
  }

  return null;
}

/**
 * Analyzes all redirect rules for multi-hop chains, loops, and conflicts with live pages/blogs.
 */
export function analyzeRedirects(
  rules: RedirectRule[],
  activeRoutes?: Array<{ path: string; title: string; type: "page" | "blog" }>,
): RedirectAnalysisSummary {
  const activeRules = rules.filter((r) => r.isActive);
  const bySource = new Map<string, RedirectRule>();
  for (const r of activeRules) {
    bySource.set(normalizeRedirectPath(r.sourcePath), r);
  }

  const chains: RedirectChainInfo[] = [];
  const loops: RedirectLoopInfo[] = [];
  const seenCycles = new Set<string>();

  for (const rule of activeRules) {
    const start = normalizeRedirectPath(rule.sourcePath);
    const firstTarget = normalizeRedirectPath(rule.targetUrl);

    if (start === firstTarget) {
      const sig = `${start}->${firstTarget}`;
      if (!seenCycles.has(sig)) {
        seenCycles.add(sig);
        loops.push({ redirectId: rule.id, cycle: [start, firstTarget] });
      }
      continue;
    }

    const hops: string[] = [start];
    const visited = new Set<string>([start]);
    let curr = firstTarget;
    let isLoop = false;

    while (curr) {
      hops.push(curr);
      if (visited.has(curr)) {
        isLoop = true;
        const cycleStart = hops.indexOf(curr);
        const cycle = hops.slice(cycleStart);
        const sig = [...cycle].sort().join("|");
        if (!seenCycles.has(sig)) {
          seenCycles.add(sig);
          loops.push({ redirectId: rule.id, cycle });
        }
        break;
      }
      visited.add(curr);
      if (isExternalUrl(curr)) break;
      const nextRule = bySource.get(curr);
      if (!nextRule) break;
      curr = normalizeRedirectPath(nextRule.targetUrl);
    }

    if (!isLoop && hops.length >= 3) {
      chains.push({
        redirectId: rule.id,
        sourcePath: start,
        hops,
        finalTarget: hops[hops.length - 1],
      });
    }
  }

  const conflicts: RedirectConflictInfo[] = [];
  if (activeRoutes && activeRoutes.length > 0) {
    const routeByPath = new Map(
      activeRoutes.map((r) => [normalizeRedirectPath(r.path), r]),
    );
    for (const rule of activeRules) {
      const match = routeByPath.get(normalizeRedirectPath(rule.sourcePath));
      if (match) {
        conflicts.push({
          redirectId: rule.id,
          sourcePath: rule.sourcePath,
          conflictTitle: match.title,
          conflictType: match.type,
        });
      }
    }
  }

  return { chains, loops, conflicts };
}
