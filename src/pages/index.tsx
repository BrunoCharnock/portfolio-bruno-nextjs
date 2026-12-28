import type { GetStaticProps } from "next";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import LandingPage from "@/components/LandingPage";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Seo from "@/components/Seo";
import { fetchProjects, type Project } from "@/lib/github";

const REVALIDATE_SECONDS = 60 * 60;
const GITHUB_TIMEOUT_MS = 8000;

interface HomeProps {
  /** null quando o GitHub falhou no build: nesse caso o navegador tenta buscar */
  projects: Project[] | null;
}

export const getStaticProps: GetStaticProps<HomeProps> = async () => {
  try {
    const projects = await fetchProjects({ signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS) });
    return { props: { projects }, revalidate: REVALIDATE_SECONDS };
  } catch (error) {
    // Fora do build, lançar o erro faz o Next manter no ar a última página válida
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;

    console.error("GitHub indisponível durante o build:", error);
    return { props: { projects: null }, revalidate: 60 };
  }
};

export default function Home({ projects }: HomeProps) {
  return (
    <>
      <Seo />
      <Navbar />
      <div className="body">
        <div className="wrapper">
          <LandingPage />
          <About />
          <Projects initialProjects={projects} />
          <Contact />
        </div>
        <Footer />
      </div>
    </>
  );
}
