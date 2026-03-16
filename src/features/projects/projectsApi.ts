import { CreateProjectInput, Project } from "../../types";
import { getStoredToken } from "../auth/authUtils";

const API_BASE = "/api";

function getAuthHeaders() {
  const token = getStoredToken();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: "An error occurred" }));
    throw new Error(error.message ?? "An error occurred");
  }
  return response.json();
}

export async function fetchProjects(): Promise<{ projects: Project[] }> {
  const response = await fetch(`${API_BASE}/projects`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function fetchProject(id: string): Promise<{ project: Project }> {
  const response = await fetch(`${API_BASE}/projects/${id}`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(response);
}

export async function createProject(
  input: CreateProjectInput,
): Promise<{ project: Project }> {
  const response = await fetch(`${API_BASE}/projects`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(input),
  });
  return handleResponse(response);
}
