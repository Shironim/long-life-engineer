import MiniSearch from 'minisearch';

let miniSearchInstance = null;

export function initSearchIndex(topicsList) {
  if (miniSearchInstance) return miniSearchInstance;

  miniSearchInstance = new MiniSearch({
    fields: ['title', 'chapterTitle', 'preview'],
    storeFields: ['id', 'title', 'chapterTitle', 'chapterSlug', 'slug', 'readingTime', 'preview'],
    searchOptions: {
      boost: { title: 3, chapterTitle: 1.5 },
      fuzzy: 0.2,
      prefix: true
    }
  });

  miniSearchInstance.addAll(topicsList);
  return miniSearchInstance;
}

export function searchTopics(query) {
  if (!miniSearchInstance || !query.trim()) return [];
  return miniSearchInstance.search(query).slice(0, 10);
}
