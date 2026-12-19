import type { Metadata } from "next";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://preventivogiusto.vercel.app/",
  },
};

export default function Page() {
  return <HomeClient />;
}
