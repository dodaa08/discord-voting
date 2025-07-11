import { IPFSMetadata, SocialLink } from "~~/types/types";

export const uploadToIPFS = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: {
      pinata_api_key: process.env.NEXT_PUBLIC_PINATA_PROJECT_ID || "",
      pinata_secret_api_key: process.env.NEXT_PUBLIC_PINATA_SECRET_KEY || "",
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Failed to upload file: ${response.status} - ${errorData?.message || response.statusText}`);
  }

  const data = await response.json();
  return `ipfs://${data.IpfsHash}`;
};

export const uploadMetadata = async (
  imageUrl: string,
  tokenName: string,
  tokenSymbol: string,
  description: string,
  socials: SocialLink,
): Promise<string> => {
  const metadata: IPFSMetadata = {
    name: tokenName,
    symbol: tokenSymbol,
    description,
    imageUrl,
    socials,
  };

  const response = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      pinata_api_key: process.env.NEXT_PUBLIC_PINATA_PROJECT_ID || "",
      pinata_secret_api_key: process.env.NEXT_PUBLIC_PINATA_SECRET_KEY || "",
    },
    body: JSON.stringify(metadata),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Failed to upload metadata: ${response.status} - ${errorData?.message || response.statusText}`);
  }

  const data = await response.json();
  return `ipfs://${data.IpfsHash}`;
};

export interface SocialLink {
  twitter?: string;
  telegram?: string;
  discord?: string;
  website?: string;
}

export interface IPFSMetadata {
  name: string;
  symbol: string;
  description: string;
  socials: SocialLink;
  imageUrl: File | string | null; // For file input
}

export function parseIPFSMetadata(jsonString: string): IPFSMetadata | null {
  try {
    // if (!jsonString || typeof jsonString !== "string") {
    //   console.warn("Invalid input to parseIPFSMetadata:", jsonString);
    //   return null;
    // }

    // const parsedData = JSON.parse(jsonString);
    // console.log("✅ parseIPFSMetadata parsedData:", parsedData);
    // let imageUrl = "";
    // if (typeof parsedData.imageUrl === "string") {
    //   if (parsedData.imageUrl.startsWith("ipfs://")) {
    //     const ipfsId = parsedData.imageUrl.replace("ipfs://", "").replace(/^\/+/, "");
    //     imageUrl = `https://gateway.pinata.cloud/ipfs/${ipfsId}`;
    //   } else {
    //     imageUrl = parsedData.imageUrl;
    //   }
    // }

    // const metadata: IPFSMetadata = {
    //   name: parsedData.name || "",
    //   symbol: parsedData.symbol || "",
    //   description: parsedData.description || "",
    //   socials: {
    //     twitter: parsedData.socials?.twitter || undefined,
    //     telegram: parsedData.socials?.telegram || undefined,
    //     discord: parsedData.socials?.discord || undefined,
    //     website: parsedData.socials?.website || undefined,
    //   },
    //   imageUrl: imageUrl || null,
    // };

    const metadata: IPFSMetadata = {
      name: "CultCoin",
      symbol: "CULT",
      description: "A community-driven token focused on decentralized finance and social impact.",
      socials: {
        twitter: "https://twitter.com/cultcoin",
        telegram: "https://t.me/cultcoin",
        discord: "https://discord.gg/cultcoin",
        website: "https://cultcoin.org",
      },
      imageUrl: "https://gateway.pinata.cloud/ipfs/QmExampleImageHash1234567890",
    };


    return metadata;
  } catch (error) {
    console.error("❌ Failed to parse IPFS metadata:", error);
    return null;
  }
}




export const fetchMetadataFromIPFS = async (
  tokenURI?: string
): Promise<IPFSMetadata | undefined> => {
  if (!tokenURI?.startsWith("ipfs://")) return;

  try {
    const ipfsUrl = tokenURI.replace("ipfs://", "https://ipfs.io/ipfs/");
    console.log("Fetching metadata from:", ipfsUrl);

    const response = await fetch(ipfsUrl);
    if (!response.ok) return;

    const metaData = await response.json();

    if (metaData?.imageUrl?.startsWith("ipfs://")) {
      const ipfsId = metaData.imageUrl.replace("ipfs://", "").replace(/^\/+/, "");
      metaData.imageUrl = `https://gateway.pinata.cloud/ipfs/${ipfsId}`;
    }

    return metaData as IPFSMetadata;
  } catch (err) {
    console.error("Error fetching token metadata from IPFS:", err);
    return undefined;
  }
};


// setMetadata({
//   ...metaData,
//   image: metaData.image ? metaData.image.replace("ipfs://", "https://ipfs.io/ipfs/") : "/placeholder.png",
// });

// setMetadata({
//   ...dummyMetadata,
//   name: subgraphData.cultToken.name,
//   symbol: subgraphData.cultToken.symbol,
//   tokenAddress: tokenAddress!,
//   marketCap: "0",
//   description: "No description available",
//   image: "https://picsum.photos/200",
// });
