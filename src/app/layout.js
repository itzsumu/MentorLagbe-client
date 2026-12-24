
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "MentorLagbe | Find Your Perfect Tutor",
  description:
    "MentorLagbe connects students with qualified tutors and makes finding the right tuition easier.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
