import { mkdir, writeFile } from 'node:fs/promises';

/**
 * Build data/github.json with aggregate language bytes.
 *
 * With GH_LANGUAGES_TOKEN (or GITHUB_TOKEN locally) it uses the GitHub
 * GraphQL viewer and includes private repositories. Without a token it
 * falls back to public REST endpoints and only public repositories.
 *
 * Privacy: private repository names and code never leave this process.
 * The output contains only aggregate byte counts, language names/colors,
 * public statistics, and a timestamp.
 */

const LOGIN = process.env.GITHUB_LOGIN || 'Falkorq';
const OUTPUT = process.env.GITHUB_DATA_OUT || 'data/github.json';
const ACTIONS = process.env.GITHUB_ACTIONS === 'true';
const TOKEN = process.env.GH_LANGUAGES_TOKEN || process.env.GITHUB_TOKEN || '';
const MAX_PUBLIC_REPOS = 30;

if (ACTIONS && !process.env.GH_LANGUAGES_TOKEN) {
  console.error(
    'GH_LANGUAGES_TOKEN is missing. Add a fine-grained token with Metadata: Read ' +
    'and Contents: Read on all repositories (or a classic token with repo read).'
  );
  process.exit(1);
}

const LANGUAGE_COLORS = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  CSS: '#563d7c',
  HTML: '#e34c26',
  Python: '#3572a5',
  Shell: '#89e051',
  PowerShell: '#012456',
  Dockerfile: '#384d54',
  Rust: '#dea584',
  'C++': '#f34b7d',
  C: '#555555',
  Java: '#b07219',
  'C#': '#178600',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Go: '#00add8',
  Ruby: '#701516',
  PHP: '#4f5d95',
  Lua: '#000080',
  Kotlin: '#a97bff',
  Swift: '#f05138',
  SCSS: '#c6538c',
  Less: '#1d365d',
  Astro: '#ff5a03',
  MDX: '#fcb32c',
  Nix: '#7e7eff'
};

const jsonHeaders = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'falkorq-moe-language-aggregator'
};

if (TOKEN) jsonHeaders.Authorization = `Bearer ${TOKEN}`;

function addLanguage(map, name, color, bytes) {
  if (!name || !Number.isFinite(bytes) || bytes <= 0) return;
  const current = map.get(name) || { name, color: color || '#8b949e', bytes: 0 };
  current.bytes += bytes;
  if (color) current.color = color;
  map.set(name, current);
}

function buildLanguages(map) {
  const all = [...map.values()].sort((a, b) => b.bytes - a.bytes);
  const total = all.reduce((sum, language) => sum + language.bytes, 0);
  if (!total) return [];

  const top = all.slice(0, 6);
  const rest = all.slice(6);
  const restBytes = rest.reduce((sum, language) => sum + language.bytes, 0);
  const entries = top.map((language) => ({
    name: language.name,
    color: language.color,
    bytes: language.bytes,
    percent: Math.round((language.bytes / total) * 1000) / 10
  }));

  if (restBytes > 0) {
    entries.push({
      name: 'Другие',
      color: '#8b949e',
      bytes: restBytes,
      percent: Math.round((restBytes / total) * 1000) / 10
    });
  }

  // Keep the bar at 100% after rounding the individual percentages.
  const rounded = entries.reduce((sum, language) => sum + language.percent, 0);
  const delta = Math.round((100 - rounded) * 10) / 10;
  if (delta !== 0) entries[entries.length - 1].percent = Math.round((entries[entries.length - 1].percent + delta) * 10) / 10;
  return entries;
}

async function graphqlAllRepos() {
  const map = new Map();
  let cursor = null;
  let totalRepos = 0;
  let followers = 0;
  let stars = 0;
  let pages = 0;

  while (true) {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { ...jsonHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query Languages($cursor: String) {
          viewer {
            login
            followers { totalCount }
            publicRepos: repositories(privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false) {
              totalCount
            }
            repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, isFork: false) {
              pageInfo { hasNextPage endCursor }
              nodes {
                isPrivate
                stargazerCount
                languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
                  edges { size node { name color } }
                }
              }
            }
          }
        }`,
        variables: { cursor }
      })
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`GitHub GraphQL ${response.status}: ${body.slice(0, 300)}`);
    }

    const payload = await response.json();
    if (payload.errors?.length) {
      throw new Error(`GitHub GraphQL: ${payload.errors.map((error) => error.message).join('; ')}`);
    }

    const viewer = payload.data?.viewer;
    if (!viewer) throw new Error('GitHub GraphQL: no viewer');
    if (viewer.login.toLowerCase() !== LOGIN.toLowerCase()) {
      throw new Error(`Token belongs to ${viewer.login}, expected ${LOGIN}`);
    }

    followers = viewer.followers.totalCount;
    totalRepos = viewer.publicRepos.totalCount;
    const repos = viewer.repositories;
    for (const repo of repos.nodes) {
      if (!repo.isPrivate) stars += repo.stargazerCount || 0;
      for (const edge of repo.languages?.edges || []) {
        addLanguage(map, edge.node?.name, edge.node?.color, Number(edge.size));
      }
    }

    pages += 1;
    if (!repos.pageInfo.hasNextPage) break;
    cursor = repos.pageInfo.endCursor;
    if (pages > 20) throw new Error('GitHub GraphQL: pagination guard');
  }

  return {
    scope: 'all',
    repos: totalRepos,
    followers,
    stars,
    languages: buildLanguages(map)
  };
}

async function restPublicRepos() {
  const userResponse = await fetch(`https://api.github.com/users/${LOGIN}`, { headers: jsonHeaders });
  if (!userResponse.ok) throw new Error(`GitHub user ${userResponse.status}`);
  const user = await userResponse.json();

  const reposResponse = await fetch(
    `https://api.github.com/users/${LOGIN}/repos?per_page=100&sort=updated&type=owner`,
    { headers: jsonHeaders }
  );
  if (!reposResponse.ok) throw new Error(`GitHub repos ${reposResponse.status}`);
  const repos = await reposResponse.json();
  if (!Array.isArray(repos)) throw new Error('GitHub repos: unexpected payload');

  const owned = repos.filter((repo) => !repo.fork).slice(0, MAX_PUBLIC_REPOS);
  const map = new Map();
  let stars = 0;
  let languageFailures = 0;

  for (const repo of owned) {
    stars += repo.stargazers_count || 0;
    try {
      const response = await fetch(repo.languages_url, { headers: jsonHeaders });
      if (!response.ok) throw new Error(String(response.status));
      const languages = await response.json();
      for (const [name, bytes] of Object.entries(languages)) {
        // The public REST response has no color; use the local Linguist
        // approximation only when the aggregate file from the Action is
        // unavailable.
        addLanguage(map, name, LANGUAGE_COLORS[name] || '#8b949e', Number(bytes));
      }
    } catch {
      languageFailures += 1;
      if (repo.language) addLanguage(map, repo.language, '#8b949e', 1);
    }
  }

  return {
    scope: 'public',
    repos: user.public_repos,
    followers: user.followers,
    stars,
    languages: buildLanguages(map),
    languageFailures
  };
}

async function main() {
  let data;
  if (TOKEN) {
    try {
      data = await graphqlAllRepos();
    } catch (error) {
      if (ACTIONS) throw error;
      console.warn(`GraphQL failed, falling back to public REST: ${error.message}`);
      data = await restPublicRepos();
    }
  } else {
    data = await restPublicRepos();
  }

  if (!data.languages.length) {
    throw new Error('No language data returned');
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    login: LOGIN,
    ...data
  };

  await mkdir('data', { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `Wrote ${OUTPUT}: ${payload.scope}, ${payload.repos} repos, ` +
    `${payload.languages.map((language) => `${language.name} ${language.percent}%`).join(', ')}`
  );
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
