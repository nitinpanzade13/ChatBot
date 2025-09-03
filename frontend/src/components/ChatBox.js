import React, { useState } from "react";
import axios from "axios";

export default function ChatBox() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { sender: "user", text: input }];
    setMessages(newMessages);

    try {
      const res = await axios.post("http://localhost:5000/chat", { message: input });
      setMessages([...newMessages, { sender: "bot", text: res.data.reply }]);
    } catch {
      setMessages([...newMessages, { sender: "bot", text: "Error connecting to server." }]);
    }

    setInput("");
  };

  return (
    <div style={styles.chatContainer}>
      <div style={styles.messages}>
        {messages.map((msg, idx) => (
          <div key={idx} style={msg.sender === "user" ? styles.userMsg : styles.botMsg}>
            {msg.text}
          </div>
        ))}
      </div>
      <div style={styles.inputBox}>
        <input
          style={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button style={styles.button} onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

const styles = {
  chatContainer: {
    width: "400px",
    height: "500px",
    border: "1px solid #ccc",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column",
    padding: "10px",
    margin: "20px auto"
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    marginBottom: "10px"
  },
  userMsg: {
    textAlign: "right",
    background: "#007bff",
    color: "white",
    padding: "8px",
    borderRadius: "10px",
    margin: "5px 0"
  },
  botMsg: {
    textAlign: "left",
    background: "#eee",
    padding: "8px",
    borderRadius: "10px",
    margin: "5px 0"
  },
  inputBox: {
    display: "flex"
  },
  input: {
    flex: 1,
    padding: "8px"
  },
  button: {
    padding: "8px 12px",
    marginLeft: "5px",
    background: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "5px"
  }
};
