import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BGTPeople from "./pages/BGTPeople";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<BGTPeople />} />
        <Route path="/people" element={<BGTPeople />} />
        <Route path="/about" element={<BGTPeople />} />
        <Route path="/features" element={<BGTPeople />} />
        <Route path="/contact" element={<BGTPeople />} />
        <Route path="/dashboard" element={<BGTPeople initialView="dashboard" />} />
        <Route path="/portal" element={<BGTPeople initialView="dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;
