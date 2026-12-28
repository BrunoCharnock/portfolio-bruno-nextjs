import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import { useTranslation } from "@/hooks/useTranslation";
import { fetchProjects, type Project } from "@/lib/github";
import styles from "@/styles/projects.module.css";

/** Textos em `projects.featured.<id>` nos arquivos de idioma */
const FEATURED_PROJECTS = [
  { id: 'voice', technologies: ['.NET', 'React', 'SIP', 'WebSocket', 'Azure OpenAI'] },
  { id: 'notifications', technologies: ['.NET', 'React', 'RabbitMQ', 'Redis', 'SQL Server'] },
  { id: 'legacy', technologies: ['.NET', 'React', 'TypeScript', 'SQL Server'] },
  { id: 'homelab', technologies: ['Claude Code', 'Telegram', 'Docker', 'Linux'] }
];

interface ProjectsProps {
  /** Projetos vindos do servidor; sem eles, a busca é feita no navegador */
  initialProjects?: Project[] | null;
}

export default function Projects({ initialProjects = null }: ProjectsProps) {
  const [fetchedProjects, setFetchedProjects] = useState<Project[]>([]);
  const [status, setStatus] = useState<'loading' | 'error' | 'done'>('loading');
  const [attempt, setAttempt] = useState(0);
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });
  const { t } = useTranslation();

  const hasInitialProjects = Boolean(initialProjects);
  const projects = initialProjects ?? fetchedProjects;

  const loading = !hasInitialProjects && status === 'loading';
  const error = !hasInitialProjects && status === 'error';

  useEffect(() => {
    if (hasInitialProjects) return;

    let active = true;

    fetchProjects()
      .then((result) => {
        if (!active) return;
        setFetchedProjects(result);
        setStatus('done');
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error fetching repositories:", err);
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [hasInitialProjects, attempt]);

  const handleRetry = () => {
    setStatus('loading');
    setAttempt((current) => current + 1);
  };

  return (
    <section id="projetos" className={styles.projectsSection} ref={ref}>
      <div className={styles.container}>
        {/* Heading */}
        <div className={`${styles.headingWrapper} ${inView ? styles.fadeIn : ''}`}>
          <h2 className={styles.heading}>{t('projects.title')}</h2>
          <div className={styles.headingLine}></div>
          <p className={styles.subheading}>
            {t('projects.featuredSubtitle')}
          </p>
        </div>

        {/* Featured Projects */}
        <div className={styles.featuredGrid}>
          {FEATURED_PROJECTS.map(({ id, technologies }, index) => (
            <article
              key={id}
              className={`${styles.featuredCard} ${inView ? styles.projectCardVisible : ''}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <p className={styles.featuredContext}>{t(`projects.featured.${id}.context`)}</p>
              <h3 className={styles.projectTitle}>{t(`projects.featured.${id}.title`)}</h3>
              <p className={styles.featuredDescription}>
                {t(`projects.featured.${id}.description`)}
              </p>
              <ul className={styles.technologies}>
                {technologies.map((technology) => (
                  <li key={technology} className={styles.technology}>{technology}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* GitHub Projects */}
        <div className={styles.githubHeading}>
          <h3 className={styles.githubTitle}>{t('projects.githubTitle')}</h3>
          <p className={styles.subheading}>{t('projects.subtitle')}</p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p className={styles.loadingText}>{t('projects.loading')}</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className={styles.errorContainer}>
            <div className={styles.errorIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <p className={styles.errorText}>{t('projects.errorLoad')}</p>
            <button
              onClick={handleRetry}
              className={styles.retryButton}
            >
              {t('projects.retry')}
            </button>
          </div>
        )}

        {/* Projects Grid */}
        {!loading && !error && projects.length > 0 && (
          <div className={styles.projectsGrid}>
            {projects.map((repo, index) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.projectCard} ${inView ? styles.projectCardVisible : ''}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Card Header */}
                <div className={styles.cardHeader}>
                  <div className={styles.iconFolder}>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                    </svg>
                  </div>
                  <div className={styles.iconExternal}>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                      <polyline points="15 3 21 3 21 9"></polyline>
                      <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                  </div>
                </div>

                {/* Card Content */}
                <div className={styles.cardContent}>
                  <h3 className={styles.projectTitle}>{repo.name}</h3>
                  <p className={styles.projectDescription}>
                    {repo.description || t('projects.noDescription')}
                  </p>
                </div>

                {/* Card Footer */}
                <div className={styles.cardFooter}>
                  {repo.language && (
                    <div className={styles.languageTag}>
                      <span className={styles.languageDot}></span>
                      {repo.language}
                    </div>
                  )}
                  <div className={styles.stats}>
                    {repo.stargazers_count > 0 && (
                      <span className={styles.stat}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                        </svg>
                        {repo.stargazers_count}
                      </span>
                    )}
                    {repo.forks_count > 0 && (
                      <span className={styles.stat}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="18" r="3"></circle>
                          <circle cx="6" cy="6" r="3"></circle>
                          <circle cx="18" cy="6" r="3"></circle>
                          <path d="M18 9v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9"></path>
                          <path d="M12 12v3"></path>
                        </svg>
                        {repo.forks_count}
                      </span>
                    )}
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* GitHub Link */}
        {!loading && !error && projects.length > 0 && (
          <div className={styles.viewMoreContainer}>
            <a
              href="https://github.com/BrunoCharnock"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.viewMoreLink}
            >
              {t('projects.viewMore')}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
