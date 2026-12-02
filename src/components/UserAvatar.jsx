import { useUserInfo } from "@hooks/index";
import { Avatar } from "@mui/material";
import React from "react";

const UserAvatar = ({ className, isMyAvatar = false, name, src }) => {
  const userInfo = useUserInfo();
  const userName = isMyAvatar ? userInfo?.data?.firstname : name;
  const avatarImage = isMyAvatar ? userInfo?.data?.avatar : src;
  console.log("user avatar", userName, avatarImage);
  return (
    <Avatar className={`!bg-primary-main ${className}`} src={avatarImage}>
      {userName?.[0]?.toUpperCase()}
    </Avatar>
  );
};

export default UserAvatar;
