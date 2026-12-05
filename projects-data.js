import { DEFAULT_HIGHLIGHTS } from "./project-highlights.js";
import { imageVariant } from "./image-variants.js";

// Public pages read Firestore through its small REST API instead of loading
// the full Firebase SDK. The admin page still uses the SDK for writes.
const FIRESTORE_URL = "https://firestore.googleapis.com/v1/projects/portfolio-3c31a/databases/(default)/documents/projects";
const FIREBASE_KEY = "AIzaSyDepBOMROJ5MrmUYAYpm5dcbWXME8ZB5Fg";

function fromValue(v) {
    if (!v || typeof v !== "object") return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return Number(v.doubleValue);
    if ("booleanValue" in v) return v.booleanValue;
    if ("timestampValue" in v) return v.timestampValue;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromValue);
    if ("mapValue" in v) return fromFields(v.mapValue.fields);
    return null;
}
function fromFields(fields) {
    const out = {};
    for (const key of Object.keys(fields || {})) out[key] = fromValue(fields[key]);
    return out;
}

async function fetchCollection() {
    const docs = [];
    let pageToken = "";
    do {
        const url = `${FIRESTORE_URL}?pageSize=300&key=${FIREBASE_KEY}${pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : ""}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Firestore " + res.status);
        const json = await res.json();
        for (const d of json.documents || []) {
            const data = fromFields(d.fields);
            docs.push({ id: d.name.split("/").pop(), data: () => data });
        }
        pageToken = json.nextPageToken || "";
    } while (pageToken);
    return { docs };
}

export const CATEGORY_LABELS = {
    games: "Games",
    web: "Web",
    backend: "Back-end",
    others: "Apps & tools"
};

export const CATEGORY_COLORS = {
    games: "#2b6f75",
    web: "#4862d4",
    backend: "#8a5a3c",
    others: "#6a606c"
};

export const DIFFICULTY_ORDER = { easy: 1, medium: 2, hard: 3 };

export const TECH = {
    html:       { label: "HTML",       color: "#b0533a" },
    css:        { label: "CSS",        color: "#4862d4" },
    js:         { label: "JavaScript", color: "#8a6d0f" },
    javascript: { label: "JavaScript", color: "#8a6d0f" },
    ts:         { label: "TypeScript", color: "#3178c6" },
    typescript: { label: "TypeScript", color: "#3178c6" },
    java:       { label: "Java",       color: "#76589a" },
    "c++":      { label: "C++",        color: "#9a5f8b" },
    "c#":       { label: "C#",         color: "#367d61" },
    python:     { label: "Python",     color: "#3776ab" },
    unity:      { label: "Unity",      color: "#4b4b55" },
    php:        { label: "PHP",        color: "#486552" },
    sql:        { label: "SQL",        color: "#a55a40" },
    hlsl:       { label: "HLSL",       color: "#6d5a91" },
    firebase:   { label: "Firebase",   color: "#b8650f" },
    assembly:   { label: "Assembly",   color: "#56707a" },
    asm:        { label: "Assembly",   color: "#56707a" }
};

export const PLACEHOLDER_IMG = "images.png";

export function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export const capitalize = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
export const techLabel = key => (TECH[key] ? TECH[key].label : key.toUpperCase());
export const techColor = key => (TECH[key] ? TECH[key].color : "#6f6873");

function parseDate(str) {
    if (!str) return new Date(0);
    const [day, month, year] = str.split("/").map(Number);
    const d = new Date(year, (month || 1) - 1, day || 1);
    return isNaN(d) ? new Date(0) : d;
}

export function formatDate(date, long = false) {
    if (!date || date.getTime() === 0) return "";
    return date.toLocaleDateString("en-GB", long
        ? { day: "numeric", month: "long", year: "numeric" }
        : { month: "long", year: "numeric" });
}

export function tag(text, color, extraClass = "") {
    return `<span class="tag ${extraClass}" style="--tag:${color}">${escapeHTML(text)}</span>`;
}

export function levelTag(p) {
    if (!p.difficulty) return "";
    const label = `${capitalize(p.difficulty)} difficulty`;
    return `<span class="level level-${escapeHTML(p.difficulty)}" role="img" aria-label="${escapeHTML(label)}" title="${escapeHTML(label)}">
        <span class="signal" aria-hidden="true"><i></i><i></i><i></i></span>
    </span>`;
}

export function metaHTML(p, longDate = false) {
    const date = formatDate(p.date, longDate);
    const level = levelTag(p);
    return `${date ? `<span>${escapeHTML(date)}</span>` : ""}${date && level ? `<span class="sep" aria-hidden="true">·</span>` : ""}${level}`;
}

export function tagsHTML(p) {
    const category = tag(CATEGORY_LABELS[p.category] || capitalize(p.category), CATEGORY_COLORS[p.category] || "#6a606c", "category");
    const techs = p.techs.map(t => tag(techLabel(t), techColor(t))).join("");
    return category + techs;
}

function normalizeProject(id, data) {
    let media = Array.isArray(data.media) && data.media.length
        ? data.media
        : (Array.isArray(data.images) && data.images.length
            ? data.images.map(url => ({ url, type: "image" }))
            : [{ url: data.imgSrc || PLACEHOLDER_IMG, type: "image" }]);
    media = media.filter(m => m && m.url)
        .map(m => m.type === "video" ? m : { ...m, display: imageVariant(m.url, 1600, m.variants) });

    const firstImage = media.find(m => m.type !== "video");
    const firstVideo = media.find(m => m.type === "video");
    const techs = (data["code-language"] || "").trim().toLowerCase().split(/\s+/).filter(Boolean);

    return {
        id,
        title: data.imgTxt || "Untitled project",
        summary: data.imgDesc || "",
        descriptionHTML: data.imgMoreDesc || "",
        category: data["data-category"] || "others",
        difficulty: data["data-difficulty"] || "",
        date: parseDate(data["data-date"]),
        techs,
        media,
        thumb: firstImage ? imageVariant(firstImage.url, 1600, firstImage.variants) : PLACEHOLDER_IMG,
        card: firstImage ? imageVariant(firstImage.url, 800, firstImage.variants) : PLACEHOLDER_IMG,
        previewVideo: firstVideo ? firstVideo.url : "",
        githubLink: data.githubLink || "",
        highlights: Array.isArray(data.highlights) && data.highlights.length
            ? data.highlights.map(s => String(s).trim()).filter(Boolean)
            : (DEFAULT_HIGHLIGHTS[id] || []),
        searchText: [data.imgTxt, data.imgDesc, data["data-category"], ...techs, ...techs.map(techLabel)]
            .join(" ")
            .toLowerCase()
    };
}

let snapshotPromise = null;
export function projectsSnapshot() {
    if (!snapshotPromise) {
        snapshotPromise = fetchCollection();
        snapshotPromise.catch(() => { snapshotPromise = null; });
    }
    return snapshotPromise;
}

export async function fetchProjects() {
    const snapshot = await projectsSnapshot();
    return snapshot.docs
        .filter(doc => !doc.id.startsWith("_"))
        .map(doc => normalizeProject(doc.id, doc.data()));
}

export function byStrongest(a, b) {
    return (DIFFICULTY_ORDER[b.difficulty] || 0) - (DIFFICULTY_ORDER[a.difficulty] || 0) || b.date - a.date;
}

export function byFeatured(a, b) {
    return (b.category === "games") - (a.category === "games") || byStrongest(a, b);
}
