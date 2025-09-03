import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ChatBox from "./components/ChatBox";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ChatBox />} />
      </Routes>
    </Router>
  );
}

export default App;
