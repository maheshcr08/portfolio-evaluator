import axios from "axios";

const baseURL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL,
  timeout: 120000,
});

export async function fetchProfile(username) {
  const { data } = await api.get(
    `/profile/${encodeURIComponent(username)}`
  );
  return data;
}

export async function fetchCachedProfile(username) {
  const { data } = await api.get(
    `/profile/${encodeURIComponent(username)}/cached`
  );
  return data;
}

export async function compareProfiles(u1, u2) {
  const { data } = await api.get("/compare", {
    params: { u1, u2 },
  });
  return data;
}

export async function healthCheck() {
  const { data } = await api.get("/health");
  return data;
}
