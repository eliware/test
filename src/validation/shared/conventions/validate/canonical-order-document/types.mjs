import isObject from "./is-object.mjs";

export default function hasType(value, type) {
  if (type === "text") return typeof value === "string" && Boolean(value.trim());
  if (type === "text-list") return Array.isArray(value) && value.length > 0 && value.every(isText);
  if (type === "nonempty-text-list")
    return Array.isArray(value) && value.length > 0 && value.every(isText);
  if (type === "text-list-map") return isObject(value) && Object.values(value).every(isTextList);
  if (type === "text-map") return isObject(value) && Object.values(value).every(isText);
  if (type === "number-map")
    return isObject(value) && Object.values(value).every((entry) => Number.isFinite(entry));
  if (type === "object-map") return isObject(value) && Object.values(value).every(isObject);
  return false;
}
function isText(value) {
  return typeof value === "string" && Boolean(value.trim());
}
function isTextList(value) {
  return Array.isArray(value) && value.every(isText);
}
