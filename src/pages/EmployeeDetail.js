import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Container, Card, Row, Col, Table, Button, Alert, Spinner } from "react-bootstrap";
import api from "../api/client";
import {
  getFullName,
  getDepartmentName,
  formatSalary,
  formatDate,
  getEmployeeProjects,
} from "../utils/employeeHelpers";

function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let redirectTimer;

    async function fetchData() {
      setLoading(true);
      setNotFound(false);
      try {
        const [empRes, depRes, proRes, workonRes] = await Promise.all([
          api.get(`/employees/${id}`),
          api.get("/departments"),
          api.get("/projects"),
          api.get("/workons"),
        ]);
        setEmployee(empRes.data);
        setDepartments(depRes.data);
        setProjects(proRes.data);
        setWorkons(workonRes.data);
      } catch (err) {
        console.error(err);
        setNotFound(true);
        redirectTimer = setTimeout(() => navigate("/"), 2000);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    return () => clearTimeout(redirectTimer);
  }, [id, navigate]);

  if (loading) {
    return (
      <Container className="py-5 text-center text-muted">
        <Spinner animation="border" size="sm" className="me-2" />
        Loading information...
      </Container>
    );
  }

  if (notFound || !employee) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          Không tìm thấy nhân viên với ID này. Đang chuyển về Trang chủ...
        </Alert>
      </Container>
    );
  }

  const empProjects = getEmployeeProjects(employee.id, workons, projects);

  return (
    <Container className="py-4">
      <Card className="detail-card mx-auto">
        <Card.Body>
          <Card.Title as="h1" className="mb-4">
            Employee Profile: {getFullName(employee.empName)}
          </Card.Title>

          <Row className="mb-4">
            <Col md={6} className="mb-3">
              <div className="detail-label">Mã nhân viên</div>
              <div className="detail-value">{employee.id}</div>
            </Col>
            <Col md={6} className="mb-3">
              <div className="detail-label">Giới tính</div>
              <div className="detail-value">{employee.empGender}</div>
            </Col>
            <Col md={6} className="mb-3">
              <div className="detail-label">Ngày sinh</div>
              <div className="detail-value">{formatDate(employee.empBirthdate)}</div>
            </Col>
            <Col md={6} className="mb-3">
              <div className="detail-label">Mức lương</div>
              <div className="detail-value">{formatSalary(employee.empSalary)}</div>
            </Col>
            <Col md={6} className="mb-3">
              <div className="detail-label">Phòng ban</div>
              <div className="detail-value">
                {getDepartmentName(employee.depId, departments)}
              </div>
            </Col>
            <Col md={6} className="mb-3">
              <div className="detail-label">Mã người giám sát</div>
              <div className="detail-value">{employee.supervisorId ?? "Không có"}</div>
            </Col>
          </Row>

          <section className="detail-section">
            <h2>Người phụ thuộc ({employee.dependents?.length || 0})</h2>
            {employee.dependents && employee.dependents.length > 0 ? (
              <Table bordered size="sm" className="mt-2">
                <thead>
                  <tr>
                    <th>Họ và Tên</th>
                    <th>Ngày sinh</th>
                    <th>Quan hệ</th>
                  </tr>
                </thead>
                <tbody>
                  {employee.dependents.map((dep, idx) => (
                    <tr key={idx}>
                      <td>{dep.fullName}</td>
                      <td>{formatDate(dep.birthDate)}</td>
                      <td>{dep.relationship}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <p className="text-muted">No dependents</p>
            )}
          </section>

          <section className="detail-section">
            <h2>Dự án đang tham gia</h2>
            {empProjects.length > 0 ? (
              <ul className="project-list">
                {empProjects.map((p) => (
                  <li key={p.proId}>
                    {p.proName} — Assigned hours: {p.totalHours} hours
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Has not participated in any project</p>
            )}
          </section>

          <Button variant="primary" className="mt-3" onClick={() => navigate("/")}>
            Quay lại danh sách
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default EmployeeDetail;
