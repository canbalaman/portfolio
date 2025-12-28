import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Projects from '@/components/Projects';
import Games from '@/components/Games';
import Movies from '@/components/Movies';
import Music from '@/components/Music';
import Books from '@/components/Books';
import Blog from '@/components/Blog';
import Certificates from '@/components/Certificates';
import Guestbook from '@/components/Guestbook';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Projects />
        <Games />
        <Movies />
        <Music />
        <Books />
        <Blog />
        <Certificates />
        <Guestbook />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
