import * as UECA from "ueca-react";
function _isAbsent(value) {
  return UECA.isUndefined(value) || value === null;
}
function decodeURLPart(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
function _decodeQueryPart(text) {
  return decodeURLPart(text.replace(/\+/g, " "));
}
function _buildURL(route, baseURL, origin = window.location.origin) {
  if (!route?.path) {
    return { url: "" };
  }
  let url;
  if (!route.path.startsWith("/")) {
    url = new URL(route.path);
  } else if (route.path.startsWith("//")) {
    url = new URL(route.path.substring(2), origin);
  } else {
    url = new URL(baseURL + route.path, origin);
  }
  const routeParams = UECA.clone(route.params) || {};
  const parts = url.pathname.split("/");
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i].startsWith(":")) {
      continue;
    }
    const name = parts[i].substring(1);
    const value = routeParams[name];
    delete routeParams[name];
    if (_isAbsent(value)) {
      return { missingParam: name };
    }
    parts[i] = encodeURIComponent(String(value));
  }
  url.pathname = parts.join("/");
  if (url.search) {
    const literals = [];
    const filled = [];
    for (const pair of url.search.slice(1).split("&")) {
      const key = _decodeQueryPart(pair.split("=")[0]);
      if (!key.startsWith(":")) {
        literals.push(pair);
        continue;
      }
      const name = key.slice(1);
      const value = routeParams[name];
      if (!_isAbsent(value)) {
        filled.push(`${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`);
      }
    }
    url.search = [...literals, ...filled].join("&");
  }
  if (route.section) {
    url.hash = route.section;
  }
  return { url: url.href };
}
function routeToURL(route, baseURL, origin) {
  const result = _buildURL(route, baseURL, origin);
  if (result.missingParam) {
    throw Error(`URL parameter "${result.missingParam}" cannot be null`);
  }
  return result.url;
}
function resolveRouteURL(route, baseURL, origin) {
  return _buildURL(route, baseURL, origin).url;
}
export {
  decodeURLPart,
  resolveRouteURL,
  routeToURL
};
//# sourceMappingURL=routeURL.js.map
