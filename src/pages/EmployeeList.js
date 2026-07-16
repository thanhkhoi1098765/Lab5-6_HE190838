import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Table, Form, Button, Spinner, Alert } from "react-bootstrap";
import api from "../api/client";
import {
  getFullName,
  getDepartmentName,
  getDependentsCount,
  formatSalary,
  getEmployeeProjects,
  formatProjectsSummary,
} from "../utils/employeeHelpers";

function EmployeeList() {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDeps, setSelectedDeps] = useState([]);

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchAll() {
    setLoading(true);
    setError(null);
    try {
      const [empRes, depRes, proRes, workonRes] = await Promise.all([
        api.get("/employees"),
        api.get("/departments"),
        api.get("/projects"),
        api.get("/workons"),
      ]);
      setEmployees(empRes.data);
      setDepartments(depRes.data);
      setProjects(proRes.data);
      setWorkons(workonRes.data);
    } catch (err) {
      console.error(err);
      setError("Không thể tải dữ liệu. Hãy chắc chắn json-server đang chạy tại cổng 9999 (npm run mock-api).");
    } finally {
      setLoading(false);
    }
  }

  function toggleDepartment(depId) {
    setSelectedDeps((prev) =>
      prev.includes(depId) ? prev.filter((id) => id !== depId) : [...prev, depId]
    );
  }

  async function handleDelete(empId) {
    const ok = window.confirm("Bạn có chắc chắn muốn xóa nhân viên này không?");
    if (!ok) return;
    try {
      await api.delete(`/employees/${empId}`);
      setEmployees((prev) => prev.filter((e) => String(e.id) !== String(empId)));
    } catch (err) {
      console.error(err);
      window.alert("Xóa nhân viên thất bại. Vui lòng thử lại.");
    }
  }

  const sortedEmployees = useMemo(() => {
    return [...employees].sort((a, b) => b.empSalary - a.empSalary);
  }, [employees]);

  const visibleEmployees = useMemo(() => {
    return sortedEmployees.filter((emp) => {
      const matchesDep =
        selectedDeps.length === 0 || selectedDeps.includes(String(emp.depId));

      const term = searchTerm.trim().toLowerCase();
      const matchesSearch =
        term === "" ||
        emp.empName.firstName.toLowerCase().includes(term) ||
        emp.empName.lastName.toLowerCase().includes(term);

      return matchesDep && matchesSearch;
    });
  }, [sortedEmployees, selectedDeps, searchTerm]);

  return (
    <div>
      <h1 className="text-center">EMPLOYEE MANAGEMENT SYSTEM</h1>

      <Container fluid className="py-4 px-4">
        <Row>
          <Col md={3} lg={2} className="mb-3">
            <div className="sidebar-card">
              <h2>Departments</h2>
              {departments.map((dep) => (
                <Form.Check
                  key={dep.id}
                  type="checkbox"
                  id={`dep-${dep.id}`}
                  label={dep.depName}
                  className="mb-2"
                  checked={selectedDeps.includes(String(dep.id))}
                  onChange={() => toggleDepartment(String(dep.id))}
                />
              ))}
            </div>
          </Col>

          <Col md={9} lg={10}>
            <Form.Control
              type="text"
              placeholder="Tìm kiếm nhân viên theo họ tên..."
              className="mb-3 search-box"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {loading && (
              <div className="d-flex align-items-center gap-2 text-muted py-3">
                <Spinner animation="border" size="sm" /> Đang tải dữ liệu...
              </div>
            )}

            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && !error && (
              <div className="table-card">
                <Table hover responsive className="mb-0 align-middle">
                  <thead
                    style={{ "--bs-table-bg": "#0a3540", "--bs-table-color": "#ffffff" }}
                  >
                    <tr>
                      <th>ID</th>
                      <th>Full Name</th>
                      <th>Salary</th>
                      <th>Gender</th>
                      <th>Department</th>
                      <th>Dependents</th>
                      <th>Participating Projects (Total Hours)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleEmployees.length === 0 && (
                      <tr>
                        <td colSpan={8} className="text-center text-muted py-4">
                          Không tìm thấy nhân viên phù hợp.
                        </td>
                      </tr>
                    )}
                    {visibleEmployees.map((emp) => {
                      const empProjects = getEmployeeProjects(emp.id, workons, projects);
                      return (
                        <tr key={emp.id}>
                          <td>{emp.id}</td>
                          <td>{getFullName(emp.empName)}</td>
                          <td>{formatSalary(emp.empSalary)}</td>
                          <td>{emp.empGender}</td>
                          <td>{getDepartmentName(emp.depId, departments)}</td>
                          <td>{getDependentsCount(emp.dependents)} người</td>
                          <td>{formatProjectsSummary(empProjects)}</td>
                          <td className="text-nowrap">
                            <Button
                              size="sm"
                              variant="primary"
                              className="me-2"
                              onClick={() => navigate(`/employee/detail/${emp.id}`)}
                            >
                              Detail
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDelete(emp.id)}
                            >
                              Delete
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>
            )}
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default EmployeeList;
