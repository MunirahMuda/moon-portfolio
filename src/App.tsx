import { MotionConfig } from 'motion/react';
import Sky from './components/Sky';
import Nav from './components/Nav';
import MoonProgress from './components/MoonProgress';
import Footer from './components/Footer';
import Hero from './contents/Hero';
import Intro from './contents/Intro';
import Experience from './contents/Experience';
import Projects from './contents/Projects';
import Skills from './contents/Skills';
import Maybes from './contents/Maybes';
import Contact from './contents/Contact';

function App() {
    return (
        // reducedMotion="user" turns transform animations off for people who ask their OS for less motion
        <MotionConfig reducedMotion="user">
            <Sky />
            <Nav />
            <main>
                <Hero />
                <Intro />
                <Experience />
                <Projects />
                <Skills />
                <Maybes />
                <Contact />
            </main>
            <Footer />
            <MoonProgress />
        </MotionConfig>
    );
}

export default App;
