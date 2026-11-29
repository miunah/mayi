// Cloudflare Worker for mayinab.com
// - Redirects www.mayinab.com -> mayinab.com (301)
// - Preserves GitHub Pages ".html" URLs used in canonicals and sitemap.xml
// - Automatically serves Portuguese (PT-BR) defaults for visitors from Brazil
//   (and other Portuguese-speaking countries / Accept-Language: pt) via HTMLRewriter,
//   while still honoring an explicit user language selection saved in cookie.

const PT_COUNTRIES = new Set(["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"]);

const PT_HOME_META = {
  title: "Mayinab · Notas de Estudo em Chat, Flashcards FSRS-5 e IA BYOK (Offline-First e Cloud Sync)",
  description: "Transforme suas anotações em conversas gostosas de revisar. App offline-first em SQLite com repetição espaçada FSRS-5, assistente de IA (BYOK/Ollama), Scribble Engine e sincronização automática Mayinab Cloud (250 MB grátis). Zero anúncios.",
  ogTitle: "Mayinab · Notas de Estudo Reinventadas como Chat (FSRS-5 e IA BYOK)",
  ogDescription: "Anote como se estivesse conversando, domine tudo com repetição espaçada FSRS-5 e IA BYOK (ou Ollama local). Offline-first, grátis com 250 MB no Mayinab Cloud e zero anúncios.",
  ogImage: "https://mayinab.com/screenshots/pt/dark/desktop/01_home.png",
  ogImageAlt: "Espaço de estudos do Mayinab no desktop com notas em chat, flashcards FSRS-5 e tópicos aninhados",
  twitterDescription: "Notas em chat offline-first, repetição espaçada FSRS-5, IA BYOK + Ollama, Scribble Engine e Mayinab Cloud (250 MB grátis, Basic 5 GB por US$ 2.99/mês e Pro 50 GB por US$ 4.99/mês). Zero anúncios.",
};

function getCookie(request, name) {
  const cookieHeader = request.headers.get("cookie") || "";
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      try {
        return decodeURIComponent(part.slice(eq + 1).trim());
      } catch {
        return part.slice(eq + 1).trim();
      }
    }
  }
  return null;
}

function prefersPortugueseFromHeader(request) {
  const accept = (request.headers.get("accept-language") || "").toLowerCase();
  if (!accept) return false;
  return accept.split(",").some((entry) => {
    const [rawLang, ...params] = entry.trim().split(";");
    if (!rawLang || !rawLang.trim().startsWith("pt")) return false;
    const qParam = params.find((p) => p.trim().startsWith("q="));
    if (qParam) {
      const q = parseFloat(qParam.trim().slice(2));
      if (Number.isFinite(q) && q <= 0) return false;
    }
    return true;
  });
}

function resolveLang(request) {
  const country = (request.cf?.country || "").toUpperCase();
  const cookieLang = getCookie(request, "mayinab-lang");

  // Respect explicit language toggle saved by the user
  if (cookieLang === "en" || cookieLang === "pt") {
    return { lang: cookieLang, country };
  }

  // Visitors from Brazil (and other Lusophone countries) ALWAYS default to Portuguese,
  // even if their browser/OS is configured in English.
  if (PT_COUNTRIES.has(country) || prefersPortugueseFromHeader(request)) {
    return { lang: "pt", country };
  }

  return { lang: "en", country };
}

function localizeHtmlResponse(res, request, pathname, statusOverride) {
  const contentType = (res.headers.get("content-type") || "").toLowerCase();
  if (!contentType.includes("text/html")) {
    return statusOverride
      ? new Response(res.body, { status: statusOverride, headers: res.headers })
      : res;
  }

  const { lang, country } = resolveLang(request);
  const isHome = pathname === "/" || pathname === "/index.html";
  const isPt = lang === "pt";

  const headers = new Headers(res.headers);
  // Prevent edge/shared caches from serving a BR response to a non-BR visitor or vice-versa
  headers.set("Cache-Control", "private, no-store");
  headers.set("Vary", "Accept-Language, CF-IPCountry, Cookie");
  headers.set("X-Mayinab-Lang", lang);
  if (country) headers.set("X-Mayinab-Country", country);
  headers.delete("ETag");

  if (request.method === "HEAD") {
    return new Response(null, { status: statusOverride || res.status, headers });
  }

  let rewriter = new HTMLRewriter()
    .on("html", {
      element(el) {
        el.setAttribute("lang", isPt ? "pt-BR" : "en");
        el.setAttribute("data-default-lang", lang);
        if (country) el.setAttribute("data-cf-country", country);
      },
    })
    .on("[data-lang]", {
      element(el) {
        const blockLang = el.getAttribute("data-lang");
        const active = blockLang === lang;
        const classes = (el.getAttribute("class") || "")
          .split(/\s+/)
          .filter((c) => c && c !== "active");
        if (active) classes.push("active");
        if (classes.length) {
          el.setAttribute("class", classes.join(" "));
        } else {
          el.removeAttribute("class");
        }
        el.setAttribute("aria-hidden", active ? "false" : "true");
      },
    });

  if (!isHome && isPt) {
    rewriter = rewriter
      .on('meta[property="og:image"], meta[name="twitter:image"]', {
        element(el) {
          const content = el.getAttribute("content");
          if (content && content.startsWith("https://mayinab.com/screenshots/en/")) {
            el.setAttribute(
              "content",
              "https://mayinab.com/screenshots/pt/" + content.slice("https://mayinab.com/screenshots/en/".length)
            );
          }
        },
      });
  }

  if (isHome && isPt) {
    rewriter = rewriter
      .on("title", {
        element(el) {
          el.setInnerContent(PT_HOME_META.title);
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.description);
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.ogTitle);
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.ogDescription);
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.ogImage);
        },
      })
      .on('meta[property="og:image:alt"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.ogImageAlt);
        },
      })
      .on('meta[property="og:locale"]', {
        element(el) {
          el.setAttribute("content", "pt_BR");
        },
      })
      .on('meta[property="og:locale:alternate"]', {
        element(el) {
          el.setAttribute("content", "en_US");
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.ogTitle);
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.twitterDescription);
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.ogImage);
        },
      })
      .on('meta[name="twitter:image:alt"]', {
        element(el) {
          el.setAttribute("content", PT_HOME_META.ogImageAlt);
        },
      })
      .on("source[srcset]", {
        element(el) {
          const srcset = el.getAttribute("srcset");
          if (srcset && srcset.startsWith("screenshots/en/")) {
            el.setAttribute("srcset", "screenshots/pt/" + srcset.slice("screenshots/en/".length));
          }
        },
      })
      .on("img[src]", {
        element(el) {
          const src = el.getAttribute("src");
          if (src && src.startsWith("screenshots/en/")) {
            el.setAttribute("src", "screenshots/pt/" + src.slice("screenshots/en/".length));
          }
          const full = el.getAttribute("data-full");
          if (full && full.startsWith("screenshots/en/")) {
            el.setAttribute("data-full", "screenshots/pt/" + full.slice("screenshots/en/".length));
          }
        },
      });
  }

  const transformed = rewriter.transform(
    new Response(res.body, { status: statusOverride || res.status, headers })
  );
  return transformed;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.mayinab.com") {
      url.hostname = "mayinab.com";
      return Response.redirect(url.toString(), 301);
    }

    const path = url.pathname;
    if (path === "/explore" || path.startsWith("/explore/")) {
      return Response.redirect(url.origin + "/#download", 302);
    }

    const method = request.method === "HEAD" ? "HEAD" : "GET";
    const asset = (p) => env.ASSETS.fetch(new Request(new URL(p, url), { method }));

    if (path.endsWith("/")) {
      // "/" -> /index.html, "/blog/" -> /blog/index.html
      const res = await asset(path + "index.html");
      if (res.status !== 404) {
        return localizeHtmlResponse(res, request, path);
      }
    } else if (!/\.[a-z0-9]+$/i.test(path)) {
      // Extensionless URL: "/contact" -> 301 "/contact.html", "/blog" -> 301 "/blog/"
      const target = (await asset(path + ".html")).ok
        ? path + ".html"
        : (await asset(path + "/index.html")).ok
          ? path + "/"
          : null;
      if (target) return Response.redirect(url.origin + target + url.search, 301);
    } else {
      // Exact file match (e.g. /index.html, /contact.html, /blog/post.html, /legal/privacy.html)
      const res = await asset(path);
      if (res.status !== 404) {
        return localizeHtmlResponse(res, request, path);
      }
    }

    const notFound = await asset("/404.html");
    return localizeHtmlResponse(notFound, request, "/404.html", 404);
  },
};
