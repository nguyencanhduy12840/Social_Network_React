import TimeAgo from "@components/TimeAgo";
import UserAvatar from "@components/UserAvatar";
import { useUserInfo } from "@hooks/index";
import { Circle } from "@mui/icons-material";
import { useGetConversationQuery } from "@services/messageApi";
import classNames from "classnames";
import { Link, useParams } from "react-router-dom";

const ConversationList = () => {
  const { data: conversations = [], isLoading } = useGetConversationQuery();
  const { userId: activeUserId } = useParams();
  console.log("conversations", conversations, isLoading);
  const { data } = useUserInfo();
  return (
    <div className="card flex h-[calc(100vh-150px)] flex-col overflow-y-auto rounded-r-none p-0">
      {conversations.map((conversation) => {
        const partner =
          conversation.sender.id == data?.id
            ? conversation.receiver
            : conversation.sender;
        const isActive = activeUserId == partner.id;
        const isUnread =
          !conversation.seen && conversation.sender.id != data?.id;
        return (
          <Link
            to={`/messages/${partner.id}`}
            key={conversation.id ?? `${partner.id}-${conversation.createdAt}`}
          >
            <div
              className={classNames(
                "relative flex items-center gap-2 px-4 py-2",
                {
                  "bg-primary-main text-white transition-all": isActive,
                },
              )}
            >
              <UserAvatar
                name={partner.firstname + " " + partner.lastname}
                src={partner.avatar}
                className={classNames({ "border-2 border-white": isActive })}
              />
              <div className="w-full">
                <div className="flex justify-between">
                  <p
                    className={classNames(
                      "font-semibold",
                      isUnread ? "font-extrabold" : "",
                    )}
                  >
                    {partner.firstname + " " + partner.lastname}
                  </p>
                  <TimeAgo
                    date={conversation.createdAt}
                    className={classNames("text-sm text-dark-400", {
                      "text-white": isActive,
                      "font-medium": isUnread,
                    })}
                  />
                </div>

                <p
                  className={classNames("text-sm text-dark-400", {
                    "text-white": isActive,
                    "font-medium text-black": isUnread,
                  })}
                >
                  {conversation.sender.id == data?.id ? (
                    <span>You: </span>
                  ) : null}
                  {conversation.message}
                </p>
              </div>
              {isUnread && (
                <Circle className="absolute right-4 top-1/2 !h-2 !w-2 text-primary-main" />
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default ConversationList;
