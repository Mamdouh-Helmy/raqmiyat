// app/consultation/page.js
import Navbar from "@/components/Navbar";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";

export const metadata = {
  title: "اطلب استشارة",
  alternates: { canonical: "/consultation" },
};

export default function ConsultationPage() {
  return (
    <main className="bg-paper">
      <Navbar />
      <CTASection />
      <Footer />
    </main>
  );
}