import { generateNotificationMessage } from "@libs/utils";
import { openSnackbar } from "@redux/slices/snackbarSlice";
import { messageApi } from "@services/messageApi";
import { rootApi } from "@services/rootApi";
import { Client } from "@stomp/stompjs";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

const stompUrl =
  import.meta.env.VITE_STOMP_URL ??
  import.meta.env.VITE_WS_URL ??
  import.meta.env.VITE_BASE_URL.replace(/^http/, "ws");

// const notificationDestination =
//   import.meta.env.VITE_STOMP_NOTIFICATION_DESTINATION ??
//   "/user/queue/notifications";

class StompClient {
  constructor() {
    this.client = null;
    this.listeners = new Map();
    this.token = null;
    this.subscriptions = new Map();
  }

  connect(token) {
    if (!token) {
      return;
    }

    // Already connected with the same token
    if (this.client?.active && this.token === token) {
      return;
    }

    this.disconnect();

    this.token = token;

    this.client = new Client({
      brokerURL: stompUrl,

      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },

      reconnectDelay: 3000,

      onConnect: () => {
        console.log("Connected to WebSocket server");

        this.subscribeToNotifications();
        this.subscribeToMessages();
        this.notify("connect");
      },

      onWebSocketClose: () => {
        this.subscriptions.clear();
        this.notify("disconnect");
      },

      onStompError: (frame) => {
        console.error("STOMP error:", frame);

        this.notify("error", frame);
      },
    });

    this.client.activate();
  }

  disconnect() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });
    this.subscriptions.clear();

    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }

    this.token = null;
  }

  subscribe(destination, eventName) {
    if (!this.client?.connected) {
      return;
    }

    if (this.subscriptions.has(destination)) {
      return;
    }

    const subscription = this.client.subscribe(destination, (message) => {
      this.handleMessage(message.body, eventName);
    });

    this.subscriptions.set(destination, subscription);
  }

  subscribeToNotifications() {
    this.subscribe("/user/queue/notifications", "notification");
  }

  subscribeToMessages() {
    this.subscribe("/user/queue/messages", "message");
  }

  // subscribeToNotifications() {
  //   if (!this.client?.connected) {
  //     return;
  //   }

  //   // Prevent duplicate subscription
  //   if (this.subscription) {
  //     return;
  //   }

  //   this.subscription = this.client.subscribe(
  //     notificationDestination,
  //     (message) => {
  //       this.handleMessage(message.body);
  //     },
  //   );
  // }

  // subscribeToMessages() {
  //   if (!this.client?.connected) {
  //     return;
  //   }

  //   // Prevent duplicate subscription
  //   if (this.subscription) {
  //     return;
  //   }

  //   this.subscription = this.client.subscribe(
  //     notificationDestination,
  //     (message) => {
  //       this.handleMessage(message.body);
  //     },
  //   );
  // }

  // handleMessage(rawMessage) {
  //   try {
  //     const notification = JSON.parse(rawMessage);

  //     console.log("Notification received:", notification);

  //     this.notify("notification", notification);

  //     if (notification.eventType) {
  //       this.notify(notification.eventType, notification);
  //     }
  //   } catch (error) {
  //     console.error("Received an invalid STOMP notification:", error);
  //   }
  // }

  handleMessage(rawMessage, eventName) {
    try {
      const data = JSON.parse(rawMessage);

      console.log(`Received ${eventName}:`, data);

      this.notify(eventName, data);

      if (data.eventType) {
        this.notify(data.eventType, data);
      }
    } catch (error) {
      console.error("Invalid STOMP message:", error);
    }
  }

  on(eventName, listener) {
    const eventListeners = this.listeners.get(eventName) ?? new Set();

    eventListeners.add(listener);

    this.listeners.set(eventName, eventListeners);
  }

  off(eventName, listener) {
    if (!listener) {
      this.listeners.delete(eventName);
      return;
    }

    const eventListeners = this.listeners.get(eventName);

    eventListeners?.delete(listener);

    if (eventListeners?.size === 0) {
      this.listeners.delete(eventName);
    }
  }

  notify(eventName, data) {
    this.listeners.get(eventName)?.forEach((listener) => listener(data));
  }
}

export const socket = new StompClient();

const SocketProvider = ({ children }) => {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const currentUserId = useSelector((state) => state.auth.userInfo?.data?.id);
  const dispatch = useDispatch();
  useEffect(() => {
    socket.connect(accessToken);

    return () => {
      socket.disconnect();
    };
  }, [accessToken]);

  useEffect(() => {
    if (!socket) return;

    socket.on("POST_LIKE", (data) => {
      console.log("POST_LIKE event received:", data?.data?.message);
      dispatch(
        rootApi.util.updateQueryData("getNotifications", undefined, (draft) => {
          draft.data.unshift({
            id: data?.notificationId,
            targetUserId: data?.targetUserId,
            keyCloakTargetUserId: data?.keyCloakTargetUserId,
            actorUserId: data?.actorUserId,
            relatedEntityId: data?.relatedEntityId,
            type: data?.eventType,
            title: "Your post was liked",
            message: data?.data?.message,
            read: false,
            createdAt: data?.occurredAt,
          });
        }),
      );
      dispatch(
        openSnackbar({
          message: generateNotificationMessage(data?.data),
          type: "info",
        }),
      );
    });

    socket.on("SEND_MESSAGE", (data) => {
      const senderId = data?.sender?.id;
      const receiverId = data?.receiver?.id;
      if (senderId == null || receiverId == null) {
        console.error("Invalid SEND_MESSAGE event:", data);
        return;
      }

      const conversationUserId =
        String(senderId) === String(currentUserId) ? receiverId : senderId;

      dispatch(
        messageApi.util.updateQueryData(
          "getMessages",
          { userId: String(conversationUserId) },
          (draft) => {
            if (
              Array.isArray(draft.messages) &&
              !draft.messages.some(
                (message) =>
                  message.id != null &&
                  data.id != null &&
                  String(message.id) === String(data.id),
              )
            ) {
              draft.messages.push(data);
            }
          },
        ),
      );
      dispatch(
        messageApi.util.updateQueryData(
          "getConversation",
          undefined,
          (draft) => {
            const currentConversationIndex = draft.findIndex(
              (conversation) =>
                String(conversation.sender?.id) ===
                  String(conversationUserId) ||
                String(conversation.receiver?.id) ===
                  String(conversationUserId),
            );
            if (currentConversationIndex !== -1) {
              draft.splice(currentConversationIndex, 1);
            }
            draft.unshift(data);
          },
        ),
      );
    });

    return () => {
      socket.off("POST_LIKE");
      socket.off("SEND_MESSAGE");
    };
  }, [currentUserId, dispatch]);

  return children;
};

export default SocketProvider;
