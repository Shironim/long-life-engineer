import MarkdownIt from 'markdown-it';
import markdownItAnchor from 'markdown-it-anchor';
import Prism from 'prismjs';
import 'prismjs/components/prism-bash.min.js';
import 'prismjs/components/prism-javascript.min.js';
import 'prismjs/components/prism-typescript.min.js';
import 'prismjs/components/prism-json.min.js';
import 'prismjs/components/prism-yaml.min.js';
import 'prismjs/components/prism-sql.min.js';
import 'prismjs/components/prism-python.min.js';
import 'prismjs/components/prism-go.min.js';

function slugify(s) {
  return String(s)
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');
}

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight: function (str, lang) {
    if (lang && Prism.languages[lang]) {
      try {
        const highlighted = Prism.highlight(str, Prism.languages[lang], lang);
        return `<pre class="language-${lang}"><button class="copy-btn" data-code="${encodeURIComponent(str)}" title="Copy code"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></button><code>${highlighted}</code></pre>`;
      } catch (__) {}
    }
    const escaped = md.utils.escapeHtml(str);
    return `<pre class="language-text"><button class="copy-btn" data-code="${encodeURIComponent(str)}" title="Copy code"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></button><code>${escaped}</code></pre>`;
  }
});

md.use(markdownItAnchor, {
  slugify,
  permalink: markdownItAnchor.permalink.headerLink({
    safariReaderFix: true
  })
});

// Custom renderer rule for images to enable lightbox zooming
const defaultImageRenderer = md.renderer.rules.image || function (tokens, idx, options, env, self) {
  return self.renderToken(tokens, idx, options);
};

md.renderer.rules.image = function (tokens, idx, options, env, self) {
  const token = tokens[idx];
  token.attrSet('loading', 'lazy');
  token.attrSet('class', 'lightbox-trigger');
  return defaultImageRenderer(tokens, idx, options, env, self);
};

// Custom link renderer for external links
const defaultLinkRenderer = md.renderer.rules.link_open || function (tokens, idx, options, env, self) {
  return self.renderToken(tokens, idx, options);
};

md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
  const token = tokens[idx];
  const hrefIndex = token.attrIndex('href');
  if (hrefIndex >= 0) {
    const href = token.attrs[hrefIndex][1];
    if (href.startsWith('http')) {
      token.attrSet('target', '_blank');
      token.attrSet('rel', 'noopener noreferrer');
    }
  }
  return defaultLinkRenderer(tokens, idx, options, env, self);
};

export function renderMarkdown(content) {
  if (!content) return '';
  return md.render(content);
}
