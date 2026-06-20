import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import CharacterSelect from "@/pages/CharacterSelect";
import LevelSelect from "@/pages/LevelSelect";
import TaskBoard from "@/pages/TaskBoard";
import Meeting from "@/pages/Meeting";
import Review from "@/pages/Review";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/character-select" element={<CharacterSelect />} />
        <Route path="/level-select" element={<LevelSelect />} />
        <Route path="/task-board/:levelId" element={<TaskBoard />} />
        <Route path="/meeting/:levelId" element={<Meeting />} />
        <Route path="/review/:levelId" element={<Review />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Router>
  );
}
