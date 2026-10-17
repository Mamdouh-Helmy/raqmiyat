//app/contact/page.js
import Navbar from "@/components/Navbar";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

export const metadata = {
  title: "تواصل معنا",
  alternates: { canonical: "/contact" },
};

export default function contact() {
  return (
    <main className="bg-paper">
      <Navbar />
      <ContactSection />
      <Footer />
    </main>
  );
}
