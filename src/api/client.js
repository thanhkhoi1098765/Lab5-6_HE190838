import axios from "axios";

// Chạy mock API bằng lệnh: npm run mock-api
// (tương đương: json-server --watch database.json --port 9999)
const api = axios.create({
  baseURL: "http://localhost:9999",
});

export default api;
