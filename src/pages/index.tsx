import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import LandingPage from "@/components/LandingPage";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Seo from "@/components/Seo";

export default function Home() {
  return (
    <>
      <Seo />
      <Navbar />
      <div className="body">
        <div className="wrapper">
          <LandingPage />
          <About />
          <Projects />
          <Contact />
        </div>
        <Footer />
      </div>
    </>
  );
}
