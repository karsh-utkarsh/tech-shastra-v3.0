import React from "react";
import HomeContent from "../components/HomeContent";
import Timeline from "../components/Timeline";
import Contact from "../components/Contact";
import FAQ from "../components/FAQ";
import Footer from "../components/Footer";

export default function Home() {
    return (
        <div className="bg-[#050505] min-h-screen w-full overflow-x-hidden">
            <div id="homepage">
                <HomeContent />
            </div>
            <div id="timeline">
                <Timeline />
            </div>
            <div id="contact">
                <Contact />
            </div>
            <div id="faq">
                <FAQ />
            </div>
            <div id="footer">
                <Footer />
            </div>
        </div>
    );
}
