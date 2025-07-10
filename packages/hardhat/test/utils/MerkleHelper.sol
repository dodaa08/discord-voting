// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import {Merkle} from "murky/src/Merkle.sol";

library MerkleHelper {
    /// @notice returns the merkle proof for a given user
    /// @param merkle The Murky library instance
    /// @param leaves array of user addresses
    /// @param index index of the user in the leaves array
    /// @return proof merkle proof for the user
    function getProof(
        Merkle merkle,
        bytes32[] memory leaves,
        uint256 index
    ) internal pure returns (bytes32[] memory) {
        return merkle.getProof(leaves, index);
    }

    function build(
        address user1,
        address user2,
        Merkle merkle
    )
        internal
        pure
        returns (bytes32[] memory merkleRoots, bytes32[] memory leaves)
    {
        // initialize arrays
        merkleRoots = new bytes32[](1);
        leaves = new bytes32[](2);

        // create the merkle tree
        address[] memory users = new address[](2);
        users[0] = address(user1);
        users[1] = address(user2);

        // create the leaves
        leaves[0] = keccak256(abi.encodePacked(user1));
        leaves[1] = keccak256(abi.encodePacked(user2));

        // return the root
        bytes32 root = merkle.getRoot(leaves);
        merkleRoots[0] = root;
    }
}
