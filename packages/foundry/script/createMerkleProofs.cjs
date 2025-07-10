const { MerkleTree } = require("merkletreejs");
const { ethers } = require("ethers");

const addresses = [
  "0x60187Bc4949eE2F01b507a9F77ad615093f44260",
  "0xA2A0a7C6C29143bF7F9612B0025CBB61c74bC06d",
];

// Define the total amount in basis points for the airdrop distribution.
// @note - 100% is represented as 1,000,000 basis points.
// This allows for precise fractional allocations in the airdrop process.
const totalAmountInBasisPoints = 1000000; // 100% = 1,000,000 basis points
const percentagePerUser = totalAmountInBasisPoints / addresses.length;

const leaves = addresses.map((address, index) =>
  ethers.keccak256(
    ethers.solidityPacked(
      ["address", "uint256"],
      [address, percentagePerUser]
    )
  )
);

const tree = new MerkleTree(leaves, ethers.keccak256, {
  sortPairs: true,
});
const root = tree.getHexRoot();

console.log("Merkle Root:", root);

// Get proof for the first address
const proof = tree.getHexProof(leaves[0]);
console.log("Proof for first address:", proof);
