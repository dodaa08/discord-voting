import type { Metadata } from "next";

const baseUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : `http://localhost:${process.env.PORT || 3000}`;
const titleTemplate = "%s";

export const getMetadata = ({
  title,
  description,
  imageRelativePath = "/cultLogo.jpg",
}: {
  title: string;
  description: string;
  imageRelativePath?: string;
}): Metadata => {
  const imageUrl = `${baseUrl}${imageRelativePath}`;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: title,
      template: titleTemplate,
    },
    description: description,
    keywords: ["CULT", "meme coins", "Monad", "cryptocurrency", "DeFi", "blockchain", "diamond hands", "reputation"],
    authors: [{ name: "CULT" }],
    creator: "CULT",
    publisher: "CULT",
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: baseUrl,
      siteName: "CULT",
      title: {
        default: title,
        template: titleTemplate,
      },
      description: description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: "CULT - The new meta for launching meme coins on Monad",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: {
        default: title,
        template: titleTemplate,
      },
      description: description,
      images: [imageUrl],
      creator: "@cult",
      site: "@cult",
    },
    icons: {
      icon: "/cultLogo.jpg",
      shortcut: "/cultLogo.jpg",
      apple: "/cultLogo.jpg",
    },
    manifest: "/manifest.json",
  };
};
