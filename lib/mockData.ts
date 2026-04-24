import type { AttentionItem } from "@/types/devbrief";

const now = Date.now();
const isoDaysAgo = (days: number) => new Date(now - days * 24 * 60 * 60 * 1000).toISOString();

export const mockItems: AttentionItem[] = [
  {
    id: "mock-pr-review-123",
    numericId: 123,
    title: "PR #123: Harden retry handling for billing sync",
    type: "Pull Request",
    status: "Active",
    source: "Mock",
    lastUpdatedAt: isoDaysAgo(0),
    url: "https://dev.azure.com/example/project/_git/repo/pullrequest/123",
    section: "prsWaitingForReview",
    waitingForUserReview: true,
    repositoryName: "platform-api"
  },
  {
    id: "mock-bug-4182",
    numericId: 4182,
    title: "Bug 4182: Checkout fails when tax service times out",
    type: "Bug",
    status: "Active",
    source: "Mock",
    lastUpdatedAt: isoDaysAgo(4),
    url: "https://dev.azure.com/example/project/_workitems/edit/4182",
    section: "assignedWorkItems",
    assignedToUser: true,
    priority: 1
  },
  {
    id: "mock-story-4101",
    numericId: 4101,
    title: "Story 4101: Add delivery estimate banner",
    type: "User Story",
    status: "In Progress",
    source: "Mock",
    lastUpdatedAt: isoDaysAgo(1),
    url: "https://dev.azure.com/example/project/_workitems/edit/4101",
    section: "assignedWorkItems",
    assignedToUser: true,
    priority: 3
  },
  {
    id: "mock-pr-created-98",
    numericId: 98,
    title: "PR #98: Refactor order import validation",
    type: "Pull Request",
    status: "Active",
    source: "Mock",
    lastUpdatedAt: isoDaysAgo(2),
    url: "https://dev.azure.com/example/project/_git/repo/pullrequest/98",
    section: "prsCreatedByMe",
    createdByUser: true,
    repositoryName: "ops-console"
  },
  {
    id: "mock-task-3990",
    numericId: 3990,
    title: "Task 3990: Update runbook links after deployment split",
    type: "Task",
    status: "New",
    source: "Mock",
    lastUpdatedAt: isoDaysAgo(0),
    url: "https://dev.azure.com/example/project/_workitems/edit/3990",
    section: "recentlyUpdated",
    assignedToUser: true,
    priority: 4
  }
];
