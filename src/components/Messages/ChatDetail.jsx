import { useUserInfo } from "@hooks/index";
import {
  useGetMessagesQuery,
  useMarkConversationAsSeenMutation,
} from "@services/messageApi";
import classNames from "classnames";
import dayjs from "dayjs";
import { useParams } from "react-router-dom";
import MessageCreation from "./MessageCreation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGetUserInfoByIdQuery } from "@services/userApi";
import UserAvatar from "@components/UserAvatar";

const ChatDetail = () => {
  const { userId } = useParams();
  const [page, setPage] = useState(1);
  const {
    currentData: data = { messages: [], pagination: {} },
    isFetching,
  } = useGetMessagesQuery({
    userId,
    page,
    limit: 10,
  });
  const { data: userInfo } = useUserInfo();
  const messageEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const isLoadingMoreRef = useRef(false);
  const previousScrollHeightRef = useRef(null);
  const userScrollUpRef = useRef(false);
  const touchPositionRef = useRef(null);
  const redirectedToLatestRef = useRef(false);
  const initialScrollDoneRef = useRef(false);
  const { data: partnerInfo } = useGetUserInfoByIdQuery(userId);
  const [markConversationAsSeen] = useMarkConversationAsSeenMutation();
  const currentPage = Number(
    data?.pageNumber ?? data?.pagination?.pageNumber ?? page,
  );
  const totalPages = Number(
    data?.totalPages ?? data?.pagination?.totalPages ?? page,
  );
  const requestedPageLoaded = currentPage === page;
  const hasOlderMessages = page > 1;

  useEffect(() => {
    setPage(1);
    isLoadingMoreRef.current = false;
    previousScrollHeightRef.current = null;
    userScrollUpRef.current = false;
    touchPositionRef.current = null;
    redirectedToLatestRef.current = false;
    initialScrollDoneRef.current = false;
  }, [userId]);

  useEffect(() => {
    if (!userId || isFetching || !requestedPageLoaded) {
      return;
    }

    if (!redirectedToLatestRef.current) {
      redirectedToLatestRef.current = true;
      if (page < totalPages) {
        setPage(totalPages);
        return;
      }
    }

    if (
      page === totalPages &&
      !initialScrollDoneRef.current &&
      messageEndRef.current
    ) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
      initialScrollDoneRef.current = true;
    }
  }, [data, isFetching, page, requestedPageLoaded, totalPages, userId]);

  useEffect(() => {
    if (!isFetching) {
      isLoadingMoreRef.current = false;
    }
  }, [isFetching]);

  useEffect(() => {
    if (!isFetching && previousScrollHeightRef.current != null) {
      const container = messagesContainerRef.current;
      if (container) {
        container.scrollTop +=
          container.scrollHeight - previousScrollHeightRef.current;
      }
      previousScrollHeightRef.current = null;
    }
  }, [data, isFetching]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (
      !isFetching &&
      requestedPageLoaded &&
      page > 1 &&
      container &&
      container.scrollHeight <= container.clientHeight &&
      !isLoadingMoreRef.current
    ) {
      isLoadingMoreRef.current = true;
      previousScrollHeightRef.current = container.scrollHeight;
      setPage((currentPage) => currentPage - 1);
    }
  }, [data, isFetching, page, requestedPageLoaded]);

  const handleMessagesScroll = (event) => {
    const { scrollTop, scrollHeight } = event.currentTarget;
    const isNearTop = scrollTop <= 50;

    if (
      userScrollUpRef.current &&
      isNearTop &&
      hasOlderMessages &&
      !isFetching &&
      !isLoadingMoreRef.current
    ) {
      userScrollUpRef.current = false;
      isLoadingMoreRef.current = true;
      previousScrollHeightRef.current = scrollHeight;
      setPage((currentPage) => currentPage - 1);
    }
  };

  const handleMessagesWheel = (event) => {
    userScrollUpRef.current = event.deltaY < 0;
  };

  const handleMessagesTouchStart = (event) => {
    touchPositionRef.current = event.touches[0]?.clientY ?? null;
  };

  const handleMessagesTouchMove = (event) => {
    const currentPosition = event.touches[0]?.clientY;
    if (currentPosition != null && touchPositionRef.current != null) {
      userScrollUpRef.current = currentPosition > touchPositionRef.current;
      touchPositionRef.current = currentPosition;
    }
  };

  useEffect(() => {
    if (userId) {
      markConversationAsSeen({ sender: userId });
    }
  }, [markConversationAsSeen, userId]);

  const getGroupMessage = (messages) => {
    const groupedByDate = messages.reduce((groups, msg) => {
      const date = dayjs(msg.createdAt).format("MM-DD-YYYY");
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(msg);
      return groups;
    }, {});
    const fullyGrouped = {};
    Object.entries(groupedByDate).forEach(([date, dateMessages]) => {
      fullyGrouped[date] = [];
      let groupedByMinutes = {};
      dateMessages.forEach((msg) => {
        const messageTime = dayjs(msg.createdAt);
        if (
          !groupedByMinutes ||
          groupedByMinutes.senderId != msg.sender.id ||
          messageTime.diff(dayjs(groupedByMinutes.endTime), "minute") > 2
        ) {
          groupedByMinutes = {
            senderId: msg.sender.id,
            startTime: msg.createdAt,
            endTime: msg.createdAt,
            messages: [msg],
          };
          fullyGrouped[date].push(groupedByMinutes);
        } else {
          groupedByMinutes.messages.push(msg);
          groupedByMinutes.endTime = msg.createdAt;
        }
      });
    });
    return fullyGrouped;
  };
  const groupedMessages = useMemo(() => {
    const messages = Array.isArray(data?.messages)
      ? data.messages
      : Array.isArray(data?.message)
        ? data.message
        : [];
    return getGroupMessage(messages);
  }, [data]);
  return (
    <div className="card flex h-[calc(100vh-150px)] flex-col rounded-l-none bg-dark-600 pt-0">
      {partnerInfo && (
        <div className="-mx-4 border-b border-dark-300 bg-white px-7 py-3 shadow">
          <div className="flex items-center">
            <UserAvatar
              name={`${partnerInfo.firstName} ${partnerInfo.lastName}`}
              src={partnerInfo.avatarImage}
            />
            <p className="ml-3 font-medium">
              {partnerInfo.firstName} {partnerInfo.lastName}
            </p>
          </div>
        </div>
      )}
      <div className="flex max-h-[calc(100%-65px)] flex-1 flex-col justify-between">
        <div
          ref={messagesContainerRef}
          onScroll={handleMessagesScroll}
          onWheel={handleMessagesWheel}
          onTouchStart={handleMessagesTouchStart}
          onTouchMove={handleMessagesTouchMove}
          className="flex flex-1 flex-col gap-2 overflow-y-auto pb-6 pt-4"
        >
          {Object.entries(groupedMessages).map(([date, groupsByMinutes]) => {
            return (
              <div key={date}>
                <div className="mb-2 flex justify-center">
                  <p className="rounded-full bg-dark-100 px-3 py-1 text-xs text-dark-500">
                    {dayjs(date).format("MMMMM D, YYYY")}
                  </p>
                </div>
                <div className="space-y-2">
                  {groupsByMinutes.map((group) => {
                    return (
                      <div key={group.startTime} className="space-y-0.5">
                        {group.messages.map((msg, index) => {
                          const isLastIndex =
                            index === group.messages.length - 1;
                          const isOwn = msg.sender.id == userInfo.id;
                          return (
                            <div
                              key={msg.id}
                              className={classNames(
                                "flex",
                                isOwn ? "justify-end" : "justify-start",
                              )}
                            >
                              <div
                                className={classNames(
                                  "max-w-[70%] rounded-lg px-4 py-2",
                                  isOwn
                                    ? "rounded-tr-none bg-primary-main text-white"
                                    : "rounded-tl-none bg-white shadow",
                                )}
                              >
                                <p>{msg.message}</p>
                                {isLastIndex && (
                                  <p
                                    className={classNames(
                                      "mt-1 text-right text-xs",
                                      isOwn ? "text-white/80" : "text-dark-400",
                                    )}
                                  >
                                    {dayjs(msg.createdAt).format("HH:mm")}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {isFetching && page > 1 && (
            <p className="py-2 text-center text-sm text-dark-400">
              Loading messages...
            </p>
          )}
          <div ref={messageEndRef} />
        </div>
        <MessageCreation userId={userId} messageEndRef={messageEndRef} />
      </div>
    </div>
  );
};

export default ChatDetail;
