import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const readmePath = path.join(rootDir, 'README.md');
const outputDir = path.join(rootDir, 'public', 'content');
const topicsOutputDir = path.join(outputDir, 'topics');

if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
if (!fs.existsSync(topicsOutputDir)) fs.mkdirSync(topicsOutputDir, { recursive: true });

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function cleanMarkdownSnippet(text) {
  return text
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/#{1,6}\s+/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

console.log('Reading README.md...');
const content = fs.readFileSync(readmePath, 'utf-8');

// Parse Table of Contents between "# Table of contents" and the first topic
const tocMatch = content.match(/# Table of contents([\s\S]*?)(?=\n# [^T])/);
if (!tocMatch) {
  console.error('Failed to locate Table of contents in README.md');
  process.exit(1);
}

const tocText = tocMatch[1];
const chapters = [];
let currentChapter = null;

const tocLines = tocText.split('\n');
for (const line of tocLines) {
  const chapterMatch = line.match(/^-\s+\*\*([^*]+)\*\*/);
  if (chapterMatch) {
    const title = chapterMatch[1].trim();
    currentChapter = {
      title,
      slug: slugify(title),
      topics: []
    };
    chapters.push(currentChapter);
    continue;
  }

  const topicMatch = line.match(/^\s*-\s+\[([^\]]+)\]\((#[^)]+)\)/);
  if (topicMatch && currentChapter) {
    const title = topicMatch[1].trim();
    const anchor = topicMatch[2].trim();
    currentChapter.topics.push({
      title,
      anchor,
      slug: slugify(title)
    });
  }
}

// Slice content for each topic
// Each topic starts with `# <Title>` after the Table of Contents
const bodyStartIndex = content.indexOf('\n# What is system design?');
const body = content.slice(bodyStartIndex);

// Split body into sections by `# `
const sections = [];
const headerRegex = /^# (.+)$/gm;
let match;
const matches = [];

while ((match = headerRegex.exec(body)) !== null) {
  matches.push({
    title: match[1].trim(),
    index: match.index
  });
}

for (let i = 0; i < matches.length; i++) {
  const current = matches[i];
  const next = matches[i + 1];
  const sectionContent = next 
    ? body.slice(current.index, next.index)
    : body.slice(current.index);

  sections.push({
    title: current.title,
    content: sectionContent.trim()
  });
}

console.log(`Parsed ${chapters.length} chapters and ${sections.length} content sections.`);

// Normalize comparison for titles
function normalizeTitle(t) {
  return t.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const allTopics = [];
let globalIndex = 0;

for (let cIdx = 0; cIdx < chapters.length; cIdx++) {
  const chapter = chapters[cIdx];
  for (let tIdx = 0; tIdx < chapter.topics.length; tIdx++) {
    const topicMeta = chapter.topics[tIdx];
    const norm = normalizeTitle(topicMeta.title);

    // Find corresponding section
    const foundSection = sections.find(s => normalizeTitle(s.title) === norm) 
      || sections.find(s => normalizeTitle(s.title).includes(norm) || norm.includes(normalizeTitle(s.title)));

    const markdown = foundSection ? foundSection.content : `# ${topicMeta.title}\n\nMateri ini sedang disiapkan.`;
    
    // Extract sub-headings (## and ###) for on-page TOC
    const headings = [];
    const subHeadingRegex = /^(#{2,3})\s+(.+)$/gm;
    let hMatch;
    while ((hMatch = subHeadingRegex.exec(markdown)) !== null) {
      headings.push({
        level: hMatch[1].length,
        text: hMatch[2].trim(),
        anchor: slugify(hMatch[2].trim())
      });
    }

    // Word count & reading time
    const words = markdown.split(/\s+/).filter(Boolean).length;
    const readingTime = Math.max(1, Math.ceil(words / 180));
    
    // Clean preview snippet
    const preview = cleanMarkdownSnippet(markdown.slice(0, 300));

    const topicId = `${chapter.slug}--${topicMeta.slug}`;
    const topicData = {
      id: topicId,
      order: globalIndex++,
      chapterIndex: cIdx,
      chapterTitle: chapter.title,
      chapterSlug: chapter.slug,
      title: topicMeta.title,
      slug: topicMeta.slug,
      readingTime,
      headings,
      preview: preview.slice(0, 160) + '...'
    };

    allTopics.push(topicData);
    topicMeta.id = topicId;
    topicMeta.readingTime = readingTime;

    // Save individual topic markdown file
    fs.writeFileSync(
      path.join(topicsOutputDir, `${topicId}.json`),
      JSON.stringify({
        ...topicData,
        markdown
      }, null, 2)
    );
  }
}

// Write manifest.json
const manifest = {
  title: "System Design Course",
  totalTopics: allTopics.length,
  chapters: chapters.map(ch => ({
    title: ch.title,
    slug: ch.slug,
    topicsCount: ch.topics.length,
    topics: ch.topics.map(t => ({
      id: t.id,
      title: t.title,
      slug: t.slug,
      readingTime: t.readingTime
    }))
  })),
  topicsList: allTopics
};

fs.writeFileSync(path.join(outputDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

console.log(`✅ Successfully generated public/content/manifest.json and ${allTopics.length} topic JSON files!`);
