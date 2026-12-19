import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Sample files with intentional bugs, so anyone can try the app without GitHub.
const folder = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "samples");

const files = [
  { id: "java", title: "Java: UserService.java", language: "java", file: "UserService.java" },
  { id: "javascript", title: "JavaScript: server.js", language: "javascript", file: "server.js" },
  { id: "python", title: "Python: users.py", language: "python", file: "users.py" },
  { id: "cpp", title: "C++: buffer.cpp", language: "cpp", file: "buffer.cpp" },
  { id: "html", title: "HTML: gallery.html", language: "html", file: "gallery.html" },
];

export const samples = files.map((f) => ({
  id: f.id,
  title: f.title,
  language: f.language,
  code: fs.readFileSync(path.join(folder, f.file), "utf8"),
}));
