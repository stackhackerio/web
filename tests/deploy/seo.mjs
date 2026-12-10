import assert from "node:assert/strict";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { parse } from "parse5";
import robotsParser from "robots-parser";

const origin = "https://stackhacker.io";

function headElements(html) {
  const document = parse(html).childNodes.find(node => node.tagName === "html");
  return document.childNodes.find(node => node.tagName === "head").childNodes;
}

export function checkHead(html, path) {
  const elements = headElements(html);
  const attr = (element, key) => element.attrs?.find(a => a.name === key)?.value;
  const canonicals = elements.filter(el => el.tagName === "link" && attr(el, "rel") === "canonical");
  assert.deepEqual(canonicals.map(el => attr(el, "href")), [new URL(path, origin).href]);
  assert.ok(elements.some(el => el.tagName === "title" && el.childNodes[0]?.value?.trim()));
  assert.ok(elements.some(el => el.tagName === "meta" && attr(el, "name") === "description" && attr(el, "content")?.trim()));
  assert.ok(!elements.some(el => ["robots", "googlebot"].includes(attr(el, "name")) && /noindex|\bnone\b/i.test(attr(el, "content"))));
  assert.doesNotMatch(html, /Stackhacker UI SaaS template|ui\.stackhacker\.io\/templates\/saas-light\.png/);
}

export function checkSitemap(xml, paths) {
  assert.equal(XMLValidator.validate(xml), true);
  const { urlset } = new XMLParser({ isArray: name => name === "url" }).parse(xml);
  assert.deepEqual(urlset.url.map(entry => entry.loc).sort(), [...new Set(paths)].map(path => new URL(path, origin).href).sort());
}

export function checkCrawlRules(text, base, paths) {
  const rules = robotsParser(new URL("/robots.txt", base).href, text);
  for (const path of paths) assert.equal(rules.isAllowed(new URL(path, base).href, "Googlebot"), true, `Crawl blocked: ${path}`);
  return rules.getSitemaps();
}
