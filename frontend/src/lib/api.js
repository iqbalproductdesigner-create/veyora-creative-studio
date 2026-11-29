import axios from "axios";

const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL?.replace(/\/+$/, "");
const SUPABASE_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;
const SESSION_KEY = "veyora_supabase_session";
const CONTENT_TABLE = "cms_content";
const IMAGE_BUCKET = "veyora-images";
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);
const authApi = axios.create({ baseURL: SUPABASE_URL ? `${SUPABASE_URL}/auth/v1` : undefined });
const restApi = axios.create({ baseURL: SUPABASE_URL ? `${SUPABASE_URL}/rest/v1` : undefined });
let refreshPromise;

function requireConfig() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Supabase belum dikonfigurasi. Isi REACT_APP_SUPABASE_URL dan REACT_APP_SUPABASE_ANON_KEY.");
  }
}

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

function saveSession(session) {
  const saved = {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: session.expires_at || Math.floor(Date.now() / 1000) + (session.expires_in || 3600),
    user: session.user,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(saved));
  return saved;
}

export function clearAuthSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem("veyora_token");
  localStorage.removeItem("admin_token");
}

async function refreshSession(session) {
  if (!refreshPromise) {
    refreshPromise = authApi
      .post("/token?grant_type=refresh_token", { refresh_token: session.refresh_token }, {
        headers: { apikey: SUPABASE_KEY },
      })
      .then(({ data }) => saveSession(data))
      .catch((error) => {
        clearAuthSession();
        throw error;
      })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

async function accessToken() {
  requireConfig();
  const session = readSession();
  if (!session) return SUPABASE_KEY;
  const validSession = session.expires_at <= Math.floor(Date.now() / 1000) + 60
    ? await refreshSession(session)
    : session;
  return validSession.access_token;
}

restApi.interceptors.request.use(async (config) => {
  requireConfig();
  config.headers.apikey = SUPABASE_KEY;
  config.headers.Authorization = `Bearer ${await accessToken()}`;
  return config;
});

export async function signInWithPassword(email, password) {
  requireConfig();
  const { data } = await authApi.post("/token?grant_type=password", { email, password }, {
    headers: { apikey: SUPABASE_KEY },
  });
  return saveSession(data);
}

export async function setPasswordFromAuthLink(password) {
  requireConfig();
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("access_token");
  if (!token || !["invite", "recovery", "signup"].includes(params.get("type"))) {
    throw new Error("Tautan aktivasi tidak valid atau sudah kedaluwarsa. Minta undangan baru.");
  }
  await authApi.put("/user", { password }, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
  });
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
}

export async function restoreAuthUser() {
  requireConfig();
  if (!readSession()) return null;
  try {
    const token = await accessToken();
    const { data } = await authApi.get("/user", {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
    });
    return data;
  } catch {
    clearAuthSession();
    return null;
  }
}

export async function isVeyoraAdmin() {
  const { data } = await restApi.post("/rpc/is_veyora_admin", {});
  return data === true;
}

export async function signOut() {
  requireConfig();
  const token = await accessToken();
  try {
    if (readSession()) {
      await authApi.post("/logout", null, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
      });
    }
  } finally {
    clearAuthSession();
  }
}

export const formatApiErrorDetail = (error) => {
  if (typeof error === "string") return error;
  const response = error?.response?.data;
  const detail = response?.detail || response?.message || response?.msg || response?.error_description || response?.error || error?.message;
  if (Array.isArray(detail)) return detail.map((item) => item.msg || JSON.stringify(item)).join(", ");
  return detail || "Terjadi kesalahan saat mengakses Supabase.";
};

function apiError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { detail: message } };
  return error;
}

function parseRoute(path) {
  const parts = path.split("?")[0].split("/").filter(Boolean);
  const isAdmin = parts[0] === "admin";
  const type = isAdmin ? parts[1] : parts[0];
  const id = isAdmin ? parts[2] : parts[1];
  const collection = ({ portfolio: "portfolio", portfolios: "portfolio", services: "services", faqs: "faqs", categories: "categories" })[type];
  return { parts, isAdmin, type, id, collection };
}

async function assertAdmin() {
  if (!readSession() || !(await isVeyoraAdmin())) throw apiError("Akses admin diperlukan.", 401);
}

async function rowsFor(collection, filters = {}) {
  const params = { select: "id,collection,data", collection: `eq.${collection}`, ...filters };
  const { data } = await restApi.get(`/${CONTENT_TABLE}`, { params });
  return data;
}

function ordered(rows) {
  return rows.map((row) => row.data).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

async function uniqueSlug(collection, value, exceptId) {
  const base = (value || "item").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
  let slug = base;
  let suffix = 2;
  while (true) {
    const matches = await rowsFor(collection, { "data->>slug": `eq.${slug}`, limit: 1 });
    if (!matches.length || matches[0].id === exceptId) return slug;
    slug = `${base}-${suffix++}`;
  }
}

async function uploadImage(formData) {
  await assertAdmin();
  const file = formData.get("file");
  if (!(file instanceof File)) throw apiError("Pilih file gambar terlebih dahulu.");
  if (!IMAGE_TYPES.has(file.type) || file.size > 8 * 1024 * 1024) {
    throw apiError("Gunakan JPG, PNG, WebP, GIF, atau SVG dengan ukuran maksimal 8MB.");
  }
  const token = await accessToken();
  const ext = (file.name.split(".").pop() || "img").toLowerCase().replace(/[^a-z0-9]/g, "");
  const objectPath = `uploads/${crypto.randomUUID()}.${ext}`;
  const endpoint = `${SUPABASE_URL}/storage/v1/object/${IMAGE_BUCKET}/${objectPath}`;
  await axios.post(endpoint, file, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": file.type,
    },
  });
  return { url: `${SUPABASE_URL}/storage/v1/object/public/${IMAGE_BUCKET}/${objectPath}`, path: objectPath };
}

const api = {
  async get(path) {
    const { parts, isAdmin, type, id, collection } = parseRoute(path);
    if (isAdmin) await assertAdmin();
    if (type === "homepage" || type === "settings") {
      const { data } = await restApi.get(`/${CONTENT_TABLE}`, {
        params: { select: "data", collection: `eq.${type}`, id: `eq.${type}`, limit: 1 },
      });
      return { data: data[0]?.data || null };
    }
    if (!collection) throw apiError(`Endpoint tidak dikenal: ${path}`, 404);
    if (id) {
      const { data } = await restApi.get(`/${CONTENT_TABLE}`, {
        params: { select: "data", collection: `eq.${collection}`, "data->>slug": `eq.${decodeURIComponent(id)}`, limit: 1 },
      });
      if (!data.length) throw apiError("Konten tidak ditemukan.", 404);
      return { data: data[0].data };
    }
    const filters = {};
    if (!isAdmin && ["services", "portfolio"].includes(collection)) filters["data->>status"] = "neq.draft";
    if (!isAdmin && collection === "categories") filters["data->>visible"] = "eq.true";
    return { data: ordered(await rowsFor(collection, filters)) };
  },

  async post(path, payload) {
    const { parts, type, collection } = parseRoute(path);
    if (type === "upload") return { data: await uploadImage(payload) };
    if (!collection || parts[0] !== "admin") throw apiError(`Endpoint tidak dikenal: ${path}`, 404);
    await assertAdmin();
    const record = { ...payload, id: payload.id || crypto.randomUUID() };
    if (collection === "portfolio") record.slug = await uniqueSlug(collection, record.slug || record.project_name);
    if (collection === "categories") record.slug = await uniqueSlug(collection, record.slug || record.name);
    await restApi.post(`/${CONTENT_TABLE}`, { id: record.id, collection, data: record }, {
      headers: { Prefer: "return=minimal" },
    });
    return { data: record };
  },

  async put(path, payload) {
    const { parts, type, id, collection } = parseRoute(path);
    if (type === "reorder") {
      await assertAdmin();
      const targetCollection = parts[2];
      await restApi.post("/rpc/reorder_veyora_content", {
        p_collection: targetCollection,
        p_ids: payload.ids,
      });
      return { data: { ok: true } };
    }
    if (type === "homepage" || type === "settings") {
      await assertAdmin();
      const record = { ...payload, id: type };
      const { data } = await restApi.post(`/${CONTENT_TABLE}?on_conflict=id`, {
        id: type, collection: type, data: record,
      }, { headers: { Prefer: "resolution=merge-duplicates,return=representation" } });
      return { data: data[0]?.data || record };
    }
    if (!collection || !id || parts[0] !== "admin") throw apiError(`Endpoint tidak dikenal: ${path}`, 404);
    await assertAdmin();
    const record = { ...payload, id };
    if (collection === "portfolio") record.slug = await uniqueSlug(collection, record.slug || record.project_name, id);
    if (collection === "categories") {
      record.slug = await uniqueSlug(collection, record.slug || record.name, id);
      await restApi.post("/rpc/update_veyora_category", { p_id: id, p_data: record });
      return { data: record };
    }
    const { data } = await restApi.patch(`/${CONTENT_TABLE}`, { data: record }, {
      params: { id: `eq.${id}`, collection: `eq.${collection}` },
      headers: { Prefer: "return=representation" },
    });
    if (!data.length) throw apiError("Konten tidak ditemukan.", 404);
    return { data: data[0].data };
  },

  async delete(path) {
    const { parts, collection, id } = parseRoute(path);
    if (!collection || !id || parts[0] !== "admin") throw apiError(`Endpoint tidak dikenal: ${path}`, 404);
    await assertAdmin();
    await restApi.delete(`/${CONTENT_TABLE}`, { params: { id: `eq.${id}`, collection: `eq.${collection}` } });
    return { data: { ok: true } };
  },
};

export default api;
