import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import GuidanceFlow from "./pages/GuidanceFlow";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/guidance/:matchId" element={<GuidanceFlow />} />
      </Routes>
    </BrowserRouter>
  );
}
