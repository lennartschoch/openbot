import type { AgentTasksSnapshot } from "@openbot/contracts/ipc";
import type { AttentionQueueSnapshot } from "@openbot/contracts/team-protocol/attention-queue-v1";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { showFailureAlert } from "@/features/analytics/failure-reports";
import { useQueryScope } from "@/features/auth/context/mobile-session-context";
import { useMobileWorkspaceActions } from "@/features/workspace/context/mobile-workspace-context";
import { queryKeys } from "@/features/workspace/model/query-keys";
import { refreshThreadUnread } from "@/features/workspace/model/task-cache";
import { haptics } from "@/shared/lib/haptics";
import { currentText } from "@/shared/lib/text";

const UNDO_MS = 5000;

export interface ArchiveThreadTarget {
  agentId: string;
  taskId: string;
  queueItemId?: string;
}

export interface ArchivedThreadState {
  agentId: string;
  taskId: string;
  serverId: string;
  token: number;
  removedItem?: AttentionQueueSnapshot["items"][number] | undefined;
  removedIndex: number;
}

function removeQueueItem(
  snapshot: AttentionQueueSnapshot | undefined,
  taskId: string,
  queueItemId?: string,
): AttentionQueueSnapshot | undefined {
  if (!snapshot) return snapshot;
  return {
    items: snapshot.items.filter(
      (item) => item.taskId !== taskId && (queueItemId === undefined || item.id !== queueItemId),
    ),
  };
}

function restoreQueueItem(
  snapshot: AttentionQueueSnapshot | undefined,
  removed: AttentionQueueSnapshot["items"][number],
  index: number,
): AttentionQueueSnapshot | undefined {
  if (!snapshot || snapshot.items.some((item) => item.id === removed.id)) return snapshot;
  const items = [...snapshot.items];
  items.splice(Math.min(index, items.length), 0, removed);
  return { items };
}

export function useThreadArchiveUndo(serverId: string) {
  const queryScope = useQueryScope();
  const queryClient = useQueryClient();
  const { controlAgentTask } = useMobileWorkspaceActions();
  const [archived, setArchived] = useState<ArchivedThreadState | null>(null);
  const archivedRef = useRef<ArchivedThreadState | null>(null);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set());
  const pendingRef = useRef(new Set<string>());
  const inFlightCloseRef = useRef(new Map<string, Promise<boolean>>());
  const tokenRef = useRef(0);

  const setArchivedState = useCallback((next: ArchivedThreadState | null) => {
    archivedRef.current = next;
    setArchived(next);
  }, []);

  useEffect(() => {
    if (archivedRef.current && archivedRef.current.serverId !== serverId) {
      setArchivedState(null);
    }
  }, [serverId, setArchivedState]);

  useEffect(() => {
    if (!archived) return;
    const timer = setTimeout(() => {
      if (archivedRef.current?.token === archived.token) setArchivedState(null);
    }, UNDO_MS);
    return () => clearTimeout(timer);
  }, [archived, setArchivedState]);

  const archive = useCallback(
    ({ agentId, taskId, queueItemId }: ArchiveThreadTarget) => {
      if (!serverId || pendingRef.current.has(taskId)) return;
      pendingRef.current.add(taskId);
      setPendingIds(new Set(pendingRef.current));
      const queueKey = queryKeys.attentionQueue(queryScope, serverId);
      const tasksKey = queryKeys.agentTasks(queryScope, serverId, agentId);
      const queueBefore = queryClient.getQueryData<AttentionQueueSnapshot>(queueKey);
      const removedIndex =
        queueBefore?.items.findIndex(
          (item) => item.taskId === taskId || (queueItemId !== undefined && item.id === queueItemId),
        ) ?? -1;
      const removedItem = removedIndex >= 0 ? queueBefore?.items[removedIndex] : undefined;
      const tasksBefore = queryClient.getQueryData<AgentTasksSnapshot>(tasksKey);
      const previousTask = tasksBefore?.tasks.find((entry) => entry.id === taskId);
      const closedAt = new Date().toISOString();
      const token = ++tokenRef.current;

      queryClient.setQueryData<AttentionQueueSnapshot>(queueKey, (stored) =>
        removeQueueItem(stored, taskId, queueItemId),
      );
      queryClient.setQueryData<AgentTasksSnapshot>(tasksKey, (stored) =>
        stored
          ? {
              ...stored,
              tasks: stored.tasks.map((entry) =>
                entry.id === taskId ? { ...entry, state: "closed", closedAt } : entry,
              ),
            }
          : stored,
      );
      setArchivedState({ agentId, taskId, serverId, token, removedItem, removedIndex });

      const request = controlAgentTask("close", { agentId, taskId }, serverId)
        .then(() => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.agentThreadReads(queryScope, serverId, agentId) });
          refreshThreadUnread(queryClient, queryScope, serverId);
          return true;
        })
        .catch((cause: unknown) => {
          if (removedItem) {
            queryClient.setQueryData<AttentionQueueSnapshot>(queueKey, (stored) =>
              restoreQueueItem(stored, removedItem, removedIndex),
            );
          }
          if (previousTask) {
            queryClient.setQueryData<AgentTasksSnapshot>(tasksKey, (stored) =>
              stored
                ? {
                    ...stored,
                    tasks: stored.tasks.map((entry) => (entry.id === taskId ? previousTask : entry)),
                  }
                : stored,
            );
          }
          if (archivedRef.current?.token === token) setArchivedState(null);
          const text = currentText();
          const title = text.t("mobile.server.threads.error.close");
          showFailureAlert(cause, "team", title, text.errorMessage(cause, title));
          return false;
        })
        .finally(() => {
          inFlightCloseRef.current.delete(taskId);
          pendingRef.current.delete(taskId);
          setPendingIds(new Set(pendingRef.current));
        });
      inFlightCloseRef.current.set(taskId, request);
    },
    [controlAgentTask, queryClient, queryScope, serverId, setArchivedState],
  );

  const restore = useCallback(() => {
    const current = archivedRef.current;
    if (!current) return;
    setArchivedState(null);
    const { agentId, taskId, serverId: targetServerId, removedItem, removedIndex } = current;
    const queueKey = queryKeys.attentionQueue(queryScope, targetServerId);
    const tasksKey = queryKeys.agentTasks(queryScope, targetServerId, agentId);
    void haptics.selection();
    if (removedItem) {
      queryClient.setQueryData<AttentionQueueSnapshot>(queueKey, (stored) =>
        restoreQueueItem(stored, removedItem, removedIndex),
      );
    }
    queryClient.setQueryData<AgentTasksSnapshot>(tasksKey, (stored) =>
      stored
        ? {
            ...stored,
            tasks: stored.tasks.map((entry) =>
              entry.id === taskId ? { ...entry, state: "idle", closedAt: null } : entry,
            ),
          }
        : stored,
    );
    const pendingClose = inFlightCloseRef.current.get(taskId);
    void (async () => {
      try {
        if (pendingClose) {
          const closed = await pendingClose;
          if (!closed) return;
        }
        await controlAgentTask("reopen", { agentId, taskId }, targetServerId);
        void queryClient.invalidateQueries({ queryKey: queueKey, exact: true });
        void queryClient.invalidateQueries({ queryKey: tasksKey, exact: true });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.agentThreadReads(queryScope, targetServerId, agentId),
        });
        refreshThreadUnread(queryClient, queryScope, targetServerId);
      } catch (cause: unknown) {
        if (removedItem) {
          queryClient.setQueryData<AttentionQueueSnapshot>(queueKey, (stored) =>
            removeQueueItem(stored, taskId, removedItem.id),
          );
        }
        void queryClient.invalidateQueries({ queryKey: queueKey, exact: true });
        void queryClient.invalidateQueries({ queryKey: tasksKey, exact: true });
        const text = currentText();
        const title = text.t("mobile.server.threads.error.reopen");
        showFailureAlert(cause, "team", title, text.errorMessage(cause, title));
      }
    })();
  }, [controlAgentTask, queryClient, queryScope, setArchivedState]);

  return useMemo(() => ({ archived, pendingIds, archive, restore }), [archived, pendingIds, archive, restore]);
}
