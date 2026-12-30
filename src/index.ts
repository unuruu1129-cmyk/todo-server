import { Hono } from "hono";

const app = new Hono();

type Task = {
  id: string;
  name: string;
  completed: boolean;
};

let tasks: Task[] = [];

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.get("/tasks", (c) => c.json({ tasks }, 200));

app.post("/tasks", async (c) => {
  const { name } = await c.req.json<Pick<Task, "name">>();

  if (typeof name !== "string" || !name.trim()) {
    return c.json({ error: "Name is required" }, 400);
  }

  const newTask: Task = {
    id: crypto.randomUUID(),
    name,
    completed: false,
  };

  tasks.unshift(newTask);
  return c.json({ tasks }, 201);
});

app.patch("/tasks/:id", async (c) => {
  const { completed } = await c.req.json<Pick<Task, "completed">>();

  if (typeof completed !== "boolean") {
    return c.json({ error: "completed must be a boolen." }, 400);
  }

  const taskId = await c.req.param("id");

  const foundTask = tasks.find((task) => task.id === taskId);

  if (!foundTask) {
    return c.json({ error: "Task not found." }, 404);
  }
  foundTask.completed = completed;
  return c.json({ message: "Successfully updated." }, 200);
});

app.delete("/tasks/:id", async (c) => {
  const taskId = c.req.param("id");
  const remainingTasks = tasks.filter((task) => task.id !== taskId);
  if (tasks.length === remainingTasks.length) {
    return c.json({ message: "Task not found." }, 404);
  }
  tasks = remainingTasks;
  return c.body(null, 200);
});

export default app;
