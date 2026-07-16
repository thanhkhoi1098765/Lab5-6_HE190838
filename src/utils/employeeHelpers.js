// Các hàm dùng chung để join/map dữ liệu quan hệ giữa employees, departments, workons, projects

export function getFullName(empName) {
  if (!empName) return "";
  return `${empName.lastName} ${empName.firstName}`;
}

export function getDepartmentName(depId, departments) {
  const dep = departments.find((d) => String(d.id) === String(depId));
  return dep ? dep.depName : "Không xác định";
}

export function getDependentsCount(dependents) {
  return Array.isArray(dependents) ? dependents.length : 0;
}

export function formatSalary(salary) {
  return `${Number(salary).toLocaleString("vi-VN")} VND`;
}

export function formatDate(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString("vi-VN");
}

// Function 4: Ghép workons + projects để tính tổng giờ làm việc theo từng dự án cho 1 nhân viên
export function getEmployeeProjects(empId, workons, projects) {
  const myWorkons = workons.filter((w) => String(w.empId) === String(empId));

  // Gộp giờ theo proId, phòng trường hợp 1 nhân viên có nhiều dòng cùng 1 dự án
  const hoursByProject = {};
  myWorkons.forEach((w) => {
    hoursByProject[w.proId] = (hoursByProject[w.proId] || 0) + Number(w.workHours || 0);
  });

  return Object.entries(hoursByProject).map(([proId, totalHours]) => {
    const project = projects.find((p) => String(p.id) === String(proId));
    return {
      proId,
      proName: project ? project.proName : "Không xác định",
      totalHours,
    };
  });
}

// Trả về chuỗi hiển thị dạng: "Website Development (30 hours); Accounting Software (20 hours)"
export function formatProjectsSummary(projectList) {
  if (!projectList || projectList.length === 0) return "Has not participated";
  return projectList.map((p) => `${p.proName} (${p.totalHours} hours)`).join("; ");
}
