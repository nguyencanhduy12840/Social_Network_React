import Button from "@components/Button";
import { TextField } from "@mui/material";
import { useSendMessageMutation } from "@services/messageApi";
import { useState } from "react";

const MessageCreation = ({ userId, messageEndRef }) => {
  const [newMessage, setNewMessage] = useState("");
  const [sendMessage] = useSendMessageMutation();

  const handleSubmit = async () => {
    await sendMessage({ message: newMessage, receiverId: userId }).unwrap();
    setNewMessage("");
    setTimeout(() => {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }, 300);
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && newMessage) {
      e.preventDefault();
      handleSubmit();
    }
  };
  return (
    <div className="card flex gap-2">
      <TextField
        className="flex-1"
        size="small"
        placeholder="Type your message here"
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        autoComplete="off"
        onKeyDown={handleKeyDown}
      />
      <Button
        variant="contained"
        size="small"
        inputProps={{ disabled: !newMessage.trim() }}
        // isLoading={isLoading}
        onClick={handleSubmit}
      >
        Send
      </Button>
    </div>
  );
};

export default MessageCreation;
