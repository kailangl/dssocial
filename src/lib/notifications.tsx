import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { errorMessage } from "@/lib/format";
import { notificationService } from "@/services/notificationService";
import type { NotificationItem, NotificationKind } from "@/types";

export type { NotificationKind };
export type Notification = NotificationItem;

type Ctx = {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: unknown;
  markAsRead: (id: number) => void;
  markAllAsRead: () => Promise<void>;
  remove: (id: number) => Promise<void>;
};

const NotificationsContext = createContext<Ctx | null>(null);
export const NOTIFICATIONS_KEY = ["notificacoes"] as const;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { authenticated } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: notificationService.list,
    enabled: authenticated,
    refetchInterval: 60_000,
  });

  const patch = (fn: (items: Notification[]) => Notification[]) =>
    queryClient.setQueryData<Notification[]>(NOTIFICATIONS_KEY, (items) => fn(items ?? []));

  const markRead = useMutation({
    mutationFn: notificationService.markRead,
    onMutate: (id) => patch((items) => items.map((n) => (n.id === id ? { ...n, read: true } : n))),
    onError: (error) => {
      toast.error(errorMessage(error));
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
    },
  });

  const markAll = useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => patch((items) => items.map((n) => ({ ...n, read: true }))),
  });

  const removeOne = useMutation({
    mutationFn: notificationService.remove,
    onSuccess: (_data, id) => patch((items) => items.filter((n) => n.id !== id)),
  });

  const value = useMemo<Ctx>(() => {
    const notifications = query.data ?? [];
    return {
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
      loading: query.isLoading,
      error: query.error,
      markAsRead: (id) => markRead.mutate(id),
      markAllAsRead: async () => {
        await markAll.mutateAsync();
      },
      remove: async (id) => {
        await removeOne.mutateAsync(id);
      },
    };
  }, [query.data, query.isLoading, query.error, markRead, markAll, removeOne]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const value = useContext(NotificationsContext);
  if (!value) throw new Error("useNotifications deve ser usado dentro de NotificationsProvider.");
  return value;
}
