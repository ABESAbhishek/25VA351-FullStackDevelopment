import http from "node:http";
import fs from "node:fs/promises";

const port = Number(process.env.PORT) || 3000;
const filePath = new URL("./file.txt", import.meta.url);
const userData = [];

const readFile = async () => {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") console.error("Could not read file.txt:", error.message);
    return "";
  }
};

const sendJson = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
};

const readJsonBody = (req) => new Promise((resolve, reject) => {
  let body = "";
  let tooLarge = false;
  req.on("data", (chunk) => {
    if (tooLarge) return;
    body += chunk;
    if (Buffer.byteLength(body, "utf8") > 1024 * 1024) {
      tooLarge = true;
      body = "";
    }
  });
  req.on("end", () => {
    if (tooLarge) {
      reject(Object.assign(new Error("Request body is too large"), { statusCode: 413 }));
      return;
    }
    try {
      resolve(body ? JSON.parse(body) : {});
    } catch {
      reject(Object.assign(new Error("Request body must be valid JSON"), { statusCode: 400 }));
    }
  });
  req.on("error", reject);
});

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && url.pathname === "/msg") {
    return sendJson(res, 200, await readFile());
  }

  if (req.method === "GET" && url.pathname === "/sis") {
    return sendJson(res, 200, { name: "aarav", id: 1223 });
  }

  if (req.method === "POST" && url.pathname === "/create") {
    try {
      const data = await readJsonBody(req);
      const name = typeof data.name === "string" ? data.name.trim() : "";
      const id = Number(data.id);
      const age = Number(data.age);
      if (!name || !Number.isInteger(id) || !Number.isFinite(age) || age < 0) {
        return sendJson(res, 400, { message: "Valid id, name and age are required" });
      }
      const user = { id, name, age };
      userData.push(user);
      return sendJson(res, 201, { message: "User created successfully", user });
    } catch (error) {
      return sendJson(res, error.statusCode || 400, { message: error.message || "Invalid request" });
    }
  }

  if (req.method === "GET" && url.pathname === "/user") {
    return sendJson(res, 200, userData);
  }

  return sendJson(res, 404, { message: "Route not found" });
});

server.listen(port, () => console.log(`Server is running on port ${port}`));
