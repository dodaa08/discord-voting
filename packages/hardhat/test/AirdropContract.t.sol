//SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {AirdropContract} from "../src/AirdropContract.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Merkle} from "murky/src/Merkle.sol";
import {MockToken, NonPayableContract} from "./utils/Mocks.sol";
import {MerkleHelper} from "./utils/MerkleHelper.sol";

contract AirdropContractTest is Test {
    AirdropContract airdropContract;
    MockToken testToken;
    MockToken revertingToken;
    NonPayableContract nonPayable;
    Merkle merkle;

    address user1;
    address user2;
    address admin;

    bytes32[] merkleRoots;
    bytes32[] merkleLeaves;

    uint256 constant INITIAL_BALANCE = 1 ether;
    uint256 constant TOTAL_AIRDROP_AMOUNT = 1_000;
    uint256 constant RECIPIENT_COUNT = 2;

    function setUp() public {
        user1 = makeAddr("user1");
        user2 = makeAddr("user2");
        admin = makeAddr("admin");

        vm.deal(user1, INITIAL_BALANCE);
        vm.deal(user2, INITIAL_BALANCE);
        vm.deal(admin, INITIAL_BALANCE);

        airdropContract = new AirdropContract();
        testToken = new MockToken("Test Airdrop Token", "TAT", false);
        revertingToken = new MockToken("Reverting Token", "RVT", true);
        nonPayable = new NonPayableContract();
        merkle = new Merkle();

        (merkleRoots, merkleLeaves) = MerkleHelper.build(user1, user2, merkle);
    }

    // ==========================================================================
    //                                 initialize() TEST CASES
    // ==========================================================================
    function testInitialize_Success() public {
        _initAirdrop(testToken, /*withMint=*/ false);

        assertEq(airdropContract.token(), address(testToken));
        assertEq(airdropContract.tokenCreator(), admin);
        assertEq(airdropContract.totalAirdropAmount(), TOTAL_AIRDROP_AMOUNT);
        assertEq(airdropContract.totalAirdropRecipientCount(), RECIPIENT_COUNT);
    }

    function testInitialize_WithZeroTokenAddress_Reverts() public {
        vm.expectRevert(AirdropContract.InvalidParameters.selector);
        airdropContract.initialize(
            address(0),
            admin,
            merkleRoots,
            TOTAL_AIRDROP_AMOUNT,
            RECIPIENT_COUNT
        );
    }

    function testInitialize_WithInvalidTokenCreator_Reverts() public {
        vm.expectRevert(AirdropContract.InvalidParameters.selector);
        airdropContract.initialize(
            address(testToken),
            address(0),
            merkleRoots,
            TOTAL_AIRDROP_AMOUNT,
            RECIPIENT_COUNT
        );
    }

    function testInitialize_WithZeroTotalAmount_Reverts() public {
        vm.expectRevert(AirdropContract.InvalidTotalAmount.selector);
        airdropContract.initialize(
            address(testToken),
            admin,
            merkleRoots,
            0,
            RECIPIENT_COUNT
        );
    }

    // ==========================================================================
    //                                 claim() TEST CASES
    // ==========================================================================
    function testClaim_Success() public {
        _initAirdrop(testToken, /*withMint=*/ true);
        bytes32[] memory proof = MerkleHelper.getProof(merkle, merkleLeaves, 0);

        vm.prank(user1);
        airdropContract.claim(proof);

        assertEq(
            testToken.balanceOf(user1),
            TOTAL_AIRDROP_AMOUNT / RECIPIENT_COUNT
        );
        assertEq(
            testToken.balanceOf(address(airdropContract)),
            TOTAL_AIRDROP_AMOUNT - (TOTAL_AIRDROP_AMOUNT / RECIPIENT_COUNT)
        );
    }

    function testFuzzClaim_Success(
        uint256 totalAmount,
        uint256 recipientCount
    ) public {
        vm.assume(recipientCount > 0); // avoid InvalidAirdropRecipientCount() error
        vm.assume(totalAmount > 0); // avoid InvalidTotalAmount() error

        airdropContract.initialize(
            address(testToken),
            admin,
            merkleRoots,
            totalAmount,
            recipientCount
        );
        MockToken(testToken).mint(address(airdropContract), totalAmount);

        bytes32[] memory proof = MerkleHelper.getProof(merkle, merkleLeaves, 0);

        vm.prank(user1);
        airdropContract.claim(proof);

        assertEq(
            testToken.balanceOf(user1),
            totalAmount / recipientCount
        );

        assertEq(
            testToken.balanceOf(address(airdropContract)),
            totalAmount - (totalAmount / recipientCount)
        );
    }

    function testClaim_WithInvalidMerkleProof_Fails() public {
        _initAirdrop(testToken, /*withMint=*/ true);
        bytes32[] memory proof = MerkleHelper.getProof(merkle, merkleLeaves, 0);

        // invalid proof by user3
        vm.prank(makeAddr("user3"));
        vm.expectRevert(AirdropContract.InvalidMerkleProof.selector);
        airdropContract.claim(proof);
    }

    function testClaim_WithFailedTransfer_Reverts() public {
        _initAirdrop(revertingToken, /*withMint=*/ true);
        bytes32[] memory proof = MerkleHelper.getProof(merkle, merkleLeaves, 0);

        vm.prank(user1);

        // reverts because mock token always reverts transfers
        vm.expectRevert(bytes("Token transfer failed"));
        airdropContract.claim(proof);
    }

    function testClaim_WithUserAlreadyClaimed_Fails() public {
        _initAirdrop(testToken, /*withMint=*/ true);
        bytes32[] memory proof = MerkleHelper.getProof(merkle, merkleLeaves, 0);

        // first real claim
        vm.prank(user1);
        airdropContract.claim(proof);

        // second claim
        vm.prank(user1);
        vm.expectRevert(AirdropContract.AlreadyClaimed.selector);
        airdropContract.claim(proof);
    }

    // =========================================================================
    //                              canClaim() TEST CASES
    // =========================================================================
    function testCanClaim_Success() public {
        _initAirdrop(testToken, /*withMint=*/ true);
        bytes32[] memory proof = MerkleHelper.getProof(merkle, merkleLeaves, 0);

        bool canClaim = airdropContract.canClaim(user1, proof);
        assertTrue(canClaim);
    }

    function testCanClaim_WithRecipientNotInMerkleTree_Reverts() public {
        _initAirdrop(testToken, /*withMint=*/ true);

        address user3 = makeAddr("user3");
        bytes32[] memory proof = new bytes32[](0);

        bool canClaim = airdropContract.canClaim(user3, proof);
        assertFalse(canClaim);
    }

    function testCanClaim_WithRecipientAlreadyClaimed_Fails() public {
        _initAirdrop(testToken, /*withMint=*/ true);

        bytes32[] memory proof = MerkleHelper.getProof(merkle, merkleLeaves, 0);

        // first claim for user1
        vm.startPrank(user1);
        airdropContract.claim(proof);

        // returns false because user already claimed once
        bool canClaim = airdropContract.canClaim(user1, proof);
        assertFalse(canClaim);
        vm.stopPrank();
    }

    function testCanClaim_WithInvalidMerkleProof_Fails() public {
        _initAirdrop(testToken, /*withMint=*/ true);

        address user3 = makeAddr("user3");
        bytes32[] memory proof = MerkleHelper.getProof(merkle, merkleLeaves, 0);

        // call canClaim with user not in merkle tree
        bool canClaim = airdropContract.canClaim(user3, proof);
        assertFalse(canClaim);
    }

    // =========================================================================
    //                            Helper Functions
    // =========================================================================
    function _initAirdrop(MockToken token, bool withMint) internal {
        airdropContract.initialize(
            address(token),
            admin,
            merkleRoots,
            TOTAL_AIRDROP_AMOUNT,
            RECIPIENT_COUNT
        );
        if (withMint) {
            MockToken(token).mint(
                address(airdropContract),
                TOTAL_AIRDROP_AMOUNT
            );
        }
    }
}
