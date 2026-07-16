import { Routes, Route } from "react-router-dom";
import EmployeeList from "./pages/EmployeeList";
import EmployeeDetail from "./pages/EmployeeDetail";

function App() {
  return (
    <Routes>
      <Route path="/" element={<EmployeeList />} />
      <Route path="/employee/detail/:id" element={<EmployeeDetail />} />
      <Route path="*" element={<EmployeeList />} />
    </Routes>
  );
}

export default App;
