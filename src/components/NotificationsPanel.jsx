import { Circle, Notifications } from "@mui/icons-material";
import { Badge, IconButton, Menu, MenuItem } from "@mui/material";
import { useGetNotificationsQuery } from "@services/notificationApi";
import { useState } from "react";
import TimeAgo from "./TimeAgo";
import { Link } from "react-router-dom";
import UserAvatar from "./UserAvatar";

const NotificationItem = ({ notification, onClick }) => {
  if (notification.message && notification.eventType === "LIKE_POST") {
    return (
      <Link to={`/users/${notification.postId}`} onClick={onClick}>
        <div className="flex items-center gap-1">
          <UserAvatar
            name={
              notification.author.firstname + " " + notification.author.lastname
            }
            src={notification.author.avatar}
          />
          <div>
            <div>
              <p className="inline-block font-semibold">
                {notification.message}
              </p>
            </div>

            <TimeAgo
              date={notification.createdAt}
              className="-mt-[1px] text-xs text-dark-400"
            />
          </div>
        </div>
      </Link>
    );
  }
  if (notification.message && notification.eventType === "COMMENT_POST") {
    return (
      <Link to={`/users/${notification.postId}`} onClick={onClick}>
        <div className="flex items-center gap-1">
          <UserAvatar
            name={
              notification.author.firstname + " " + notification.author.lastname
            }
            src={notification.author.avatar}
          />
          <div>
            <div>
              <p className="inline-block font-semibold">
                {notification.message}
              </p>
            </div>

            <TimeAgo
              date={notification.createdAt}
              className="-mt-[1px] text-xs text-dark-400"
            />
          </div>
        </div>
      </Link>
    );
  }
  if (notification.message && notification.eventType === "MESSAGE") {
    return (
      <Link to={`/messages/${notification.author.id}`} onClick={onClick}>
        <div className="flex items-center gap-1">
          <UserAvatar
            name={
              notification.author.firstname + " " + notification.author.lastname
            }
            src={notification.author.avatar}
          />
          <div>
            <div>
              <p className="inline-block font-semibold">
                {notification.message}
              </p>
            </div>

            <TimeAgo
              date={notification.createdAt}
              className="-mt-[1px] text-xs text-dark-400"
            />
          </div>
        </div>
      </Link>
    );
  }
};
const NotificationsPanel = () => {
  const { data = {} } = useGetNotificationsQuery();

  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const notifications = data?.data || [];

  const newNotificationsCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  return (
    <>
      <IconButton size="medium" onClick={handleNotificationClick}>
        <Badge badgeContent={newNotificationsCount || undefined} color="error">
          <Notifications />
        </Badge>
      </IconButton>

      <Menu
        open={!!anchorEl}
        anchorEl={anchorEl}
        onClose={handleMenuClose}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        classes={{
          paper: "!min-w-80 !max-h-80 overflow-y-auto",
        }}
      >
        {notifications.map((notification) => (
          <MenuItem
            key={notification.id}
            onClick={handleMenuClose}
            className="flex !justify-between"
          >
            <NotificationItem
              notification={notification}
              onClick={handleMenuClose}
            />

            {!notification.read && (
              <Circle className="ml-1 !h-2 !w-2 text-primary-main" />
            )}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default NotificationsPanel;
