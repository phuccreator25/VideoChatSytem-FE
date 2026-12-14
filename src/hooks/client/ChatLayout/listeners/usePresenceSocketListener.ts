import { useEffect } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../redux/store";
import {
  setOnlineUsers,
  updateUserPresence,
} from "../../../../redux/client/contact.redux";
import {
  updateStatusUser,
} from "../../../../redux/client/chat.redux";
import {
  bindOnlineUsers,
  bindUserPresenceChanged,
  unbindOnlineUsers,
  unbindUserPresenceChanged,
  type OnlineUserSocket,
} from "../../../../socket/client/authSocket.socket";
import type { ProfileData } from "../../../../types/data.type";

type UsePresenceSocketListenerProps = {
  currentUser: ProfileData;
};

export default function usePresenceSocketListener({
  currentUser,
}: UsePresenceSocketListenerProps) {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (!currentUser) return;

    const handleOnlineUsers = (users: OnlineUserSocket[]) => {
      dispatch(setOnlineUsers(users));
    };

    const handlePresenceChanged = (payload: {
      userId: string;
      isOnline: boolean;
      lastSeenAt?: string | null;
      name: string;
      avatar: string;
    }) => {
      dispatch(
        updateUserPresence({
          userId: payload.userId,
          name: payload.name,
          avatar: payload.avatar,
          isOnline: payload.isOnline,
        }),
      );

      dispatch(
        updateStatusUser({
          userId: payload.userId,
          isOnline: payload.isOnline,
          lastSeenAt: payload.lastSeenAt,
        }),
      );
    };

    bindOnlineUsers(handleOnlineUsers);
    bindUserPresenceChanged(handlePresenceChanged);

    return () => {
      unbindOnlineUsers(handleOnlineUsers);
      unbindUserPresenceChanged(handlePresenceChanged);
    };
  }, [dispatch, currentUser]);
}
