const GITHUB_USER = 'BrunoCharnock';
const REPOS_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`;

export interface Project {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
}

function isValidRepository(obj: unknown): obj is Project & { fork?: boolean } {
  return (
    obj !== null &&
    typeof obj === 'object' &&
    'id' in obj && typeof obj.id === 'number' &&
    'name' in obj && typeof obj.name === 'string' &&
    'html_url' in obj && typeof obj.html_url === 'string' &&
    'description' in obj && (obj.description === null || typeof obj.description === 'string') &&
    'language' in obj && (obj.language === null || typeof obj.language === 'string') &&
    'stargazers_count' in obj && typeof obj.stargazers_count === 'number' &&
    'forks_count' in obj && typeof obj.forks_count === 'number' &&
    obj.html_url.startsWith('https://github.com/')
  );
}

/** Repositórios próprios, do push mais recente ao mais antigo. Lança erro se não houver nenhum. */
export async function fetchProjects(init?: RequestInit): Promise<Project[]> {
  const response = await fetch(REPOS_URL, init);

  if (!response.ok) {
    throw new Error(`GitHub API returned status ${response.status}`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('GitHub API response is not an array');
  }

  const projects = data
    .filter(isValidRepository)
    // O repositório com o nome do usuário é só o README do perfil
    .filter((repo) => !repo.fork && repo.name !== GITHUB_USER)
    .map(({ id, name, html_url, description, language, stargazers_count, forks_count }) => ({
      id, name, html_url, description, language, stargazers_count, forks_count,
    }));

  if (projects.length === 0) {
    throw new Error('No valid repositories found');
  }

  return projects;
}
