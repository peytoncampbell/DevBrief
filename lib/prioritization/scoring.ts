import type { AttentionItem, ScoredAttentionItem } from "@/types/devbrief";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysSince(date: string) {
  const time = new Date(date).getTime();
  if (Number.isNaN(time)) return 0;
  return Math.max(0, Math.floor((Date.now() - time) / DAY_MS));
}

export function scoreItem(item: AttentionItem): ScoredAttentionItem {
  const ageInDays = daysSince(item.lastUpdatedAt);
  const reasons: string[] = [];
  let score = 0;

  if (item.waitingForUserReview) {
    score += 45;
    reasons.push("Waiting on your review");
  }

  if (item.type === "Bug" && (item.priority ?? 4) <= 2) {
    score += 38;
    reasons.push("High priority bug");
  } else if ((item.priority ?? 4) <= 2) {
    score += 24;
    reasons.push("High priority");
  }

  if (item.assignedToUser) {
    score += 18;
    reasons.push("Assigned to you");
  }

  if (ageInDays <= 1) {
    score += 16;
    reasons.push("Recently updated");
  }

  if (ageInDays >= 3) {
    score += 13;
    reasons.push("Stale for 3+ days");
  }

  if (item.createdByUser && item.status.toLowerCase().includes("active")) {
    score += 8;
  }

  return {
    ...item,
    score,
    reason: reasons[0] ?? "Needs attention"
  };
}

export function prioritizeItems<T extends AttentionItem>(items: T[]) {
  return items
    .map(scoreItem)
    .sort((a, b) => b.score - a.score || new Date(b.lastUpdatedAt).getTime() - new Date(a.lastUpdatedAt).getTime());
}

export function buildDailySummary(items: ScoredAttentionItem[]) {
  const assignedCount = items.filter((item) => item.section === "assignedWorkItems").length;
  const reviewCount = items.filter((item) => item.waitingForUserReview).length;
  const staleCount = items.filter((item) => {
    const age = daysSince(item.lastUpdatedAt);
    return age >= 3;
  }).length;
  const topItem = [...items].sort((a, b) => b.score - a.score)[0];

  if (!topItem) {
    return "No active Azure DevOps items need your attention right now.";
  }

  return `You have ${assignedCount} assigned work item${assignedCount === 1 ? "" : "s"}, ${reviewCount} PR${reviewCount === 1 ? "" : "s"} waiting for your review, and ${staleCount} stale item${staleCount === 1 ? "" : "s"}. Your top priority is ${topItem.title} because it is ${topItem.reason.toLowerCase()}.`;
}
