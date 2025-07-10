// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.23;

import {Test} from "forge-std/Test.sol";
import {ERC20Mock} from "@openzeppelin/contracts/mocks/token/ERC20Mock.sol";
import {console} from "forge-std/console.sol";
import {CultFactory} from "../src/CultFactory.sol";
import {CultFactoryProxy} from "../src/CultFactoryProxy.sol";
import {Merkle} from "murky/src/Merkle.sol";
import {MerkleHelper} from "./utils/MerkleHelper.sol";
import {AirdropContract} from "../src/AirdropContract.sol";
import {Cult} from "../src/Cult.sol";
import {CultRewards} from "../src/CultRewards.sol";
import {BondingCurve} from "../src/BondingCurve.sol";
import {MockNonFungiblePositionManager} from "./utils/MockNonFungiblePositionManager.sol";
import {MockSwapRouter} from "./utils/MockSwapRouter.sol";

contract CultFactoryTest is Test {
    CultFactory private factory;
    address private owner;
    address private tokenImpl;
    address private bondingCurveImpl;
    address private airdropImpl;
    address private logic;
    uint256 private BASIS_POINTS;

    /* needed for cult setup */
    address private protocolFeeRecipient;
    address private cultRewards;
    address private weth;
    address private nonfungiblePositionManager;
    address private swapRouter;

    // Merkle setup
    Merkle private merkle;
    bytes32[] private roots;
    bytes32[] private leaves;

    function setUp() public {
        owner = makeAddr("OWNER");
        protocolFeeRecipient = makeAddr("PROTOCOL_FEE_RECIPIENT");
        nonfungiblePositionManager = address(
            new MockNonFungiblePositionManager()
        );
        weth = address(new ERC20Mock());
        swapRouter = address(new MockSwapRouter());

        vm.startPrank(owner);

        /* setup cult */
        cultRewards = address(new CultRewards());
        tokenImpl = address(
            new Cult(
                protocolFeeRecipient,
                cultRewards,
                weth,
                nonfungiblePositionManager,
                swapRouter
            )
        );

        bondingCurveImpl = address(new BondingCurve());
        airdropImpl = address(new AirdropContract());

        merkle = new Merkle();
        (roots, leaves) = MerkleHelper.build(owner, tokenImpl, merkle);

        // Deploy logic and proxy, initializing in one call
        logic = address(new TestableFactory());
        bytes memory data = abi.encodeWithSelector(
            CultFactory.initialize.selector,
            owner,
            tokenImpl,
            bondingCurveImpl,
            airdropImpl
        );

        CultFactoryProxy proxy = new CultFactoryProxy(logic, data);

        factory = CultFactory(address(proxy));
        factory.updateMerkleRoot(roots[0], uint32(leaves.length));

        BASIS_POINTS = factory.BASIS_POINTS();
        vm.stopPrank();

        vm.deal(owner, 10 ether); // have some for deploy tests
    }

    // ======================================================================
    //                          Initialization Tests
    // ======================================================================

    function test_initialize_setsState() public view {
        assertEq(factory.owner(), owner);
        assertEq(factory.tokenImplementation(), tokenImpl);
        assertEq(factory.bondingCurve(), bondingCurveImpl);
        assertEq(factory.airdropImplementation(), airdropImpl);
        assertEq(factory.tokenCount(), 0);
    }

    function test_initialize_revertOnSecondCall() public {
        vm.expectRevert();
        factory.initialize(owner, tokenImpl, bondingCurveImpl, airdropImpl);
    }

    // ======================================================================
    //                       Implementation Tests
    // ======================================================================

    function test_implementation_returnsLogic() public view {
        address impl = factory.implementation();
        assertEq(impl, logic);
    }

    // ======================================================================
    //                       Merkle Root Tests
    // ======================================================================

    function test_updateMerkleRoot_success() public {
        vm.startPrank(owner);

        bytes32 root = keccak256("leaf");
        uint32 count = 42;
        factory.updateMerkleRoot(root, count);
        assertEq(factory.validMerkleRoots(root), count);
    }

    function test_updateMerkleRoot_revertZeroRoot() public {
        vm.startPrank(owner);

        vm.expectRevert(CultFactory.InvalidMerkleRoot.selector);
        factory.updateMerkleRoot(bytes32(0), 1);
    }

    function test_updateMerkleRoot_revertZeroCount() public {
        vm.startPrank(owner);

        bytes32 root = keccak256("leaf");
        vm.expectRevert(CultFactory.InvalidParameters.selector);
        factory.updateMerkleRoot(root, 0);
    }

    // ======================================================================
    //                   Airdrop Count Tests
    // ======================================================================

    function test_calculateAirdrop_zeroPercent() public view {
        bytes32[] memory emptyRoots;
        uint32 count = TestableFactory(address(factory)).calculateAirdropCount(
            emptyRoots,
            0
        );
        assertEq(count, 0);
    }

    function test_calculateAirdrop_invalidPercentTooLow() public {
        vm.expectRevert(CultFactory.InvalidAirdropPercentage.selector);
        TestableFactory(address(factory)).calculateAirdropCount(roots, 9999);
    }

    function test_calculateAirdrop_invalidPercentTooHigh() public {
        vm.expectRevert(CultFactory.InvalidAirdropPercentage.selector);
        TestableFactory(address(factory)).calculateAirdropCount(
            roots,
            uint32((BASIS_POINTS / 10) + 1)
        );
    }

    function test_calculateAirdrop_tooManyRoots() public {
        bytes32[] memory tooMany = new bytes32[](5);
        for (uint i; i < 5; ++i) tooMany[i] = roots[0];
        vm.expectRevert(CultFactory.InvalidMerkleRoot.selector);
        TestableFactory(address(factory)).calculateAirdropCount(tooMany, 10000);
    }

    function test_calculateAirdrop_missingRoot() public {
        bytes32[] memory other = new bytes32[](1);
        other[0] = keccak256("other");
        vm.expectRevert(CultFactory.InvalidMerkleRoot.selector);
        TestableFactory(address(factory)).calculateAirdropCount(other, 10000);
    }

    function test_calculateAirdrop_success() public view {
        uint32 count = TestableFactory(address(factory)).calculateAirdropCount(
            roots,
            10000
        );
        assertEq(count, uint32(leaves.length));
    }

    // ======================================================================
    //                     Parameter Validation
    // ======================================================================

    function test_deploy_revertInvalidParams() public {
        bytes32[] memory emptyRoots;
        vm.expectRevert(CultFactory.InvalidParameters.selector);
        factory.deploy(address(1), "", "Name", "SYM", emptyRoots, 0);
    }

    // ======================================================================
    //                       Deploy Function Tests
    // ======================================================================

    function test_deploy_success() public {
        vm.startPrank(owner);

        uint initialCount = factory.tokenCount();
        address newToken = factory.deploy{value: 1 ether}(
            address(owner), // tokenCreator
            "uri",
            "Name",
            "SYM",
            roots,
            10000 // 1%
        );

        assertEq(factory.tokenCount(), initialCount + 1);
        assertTrue(newToken != address(0));
    }

    // ======================================================================
    //                   Upgrade Authorization Tests
    // ======================================================================

    /// @notice Only the owner can authorize an upgrade via UUPS
    function test_authorizeUpgrade_Success_forOwner() public {
        vm.startPrank(owner);
        Cult newImpl = new Cult(
            protocolFeeRecipient,
            cultRewards,
            weth,
            nonfungiblePositionManager,
            swapRouter
        );

        TestableFactory(address(factory)).authorizeUpgrade(address(newImpl));
    }

    /// @notice reverts if non owner tries to authorize an upgrade via UUPS
    function test_authorizeUpgrade_Reverts_forNonOwner() public {
        vm.startPrank(address(1));
        Cult newImpl = new Cult(
            protocolFeeRecipient,
            cultRewards,
            weth,
            nonfungiblePositionManager,
            swapRouter
        );

        vm.expectRevert();
        TestableFactory(address(factory)).authorizeUpgrade(address(newImpl));
    }
}

// A helper contract exposing internal calculate function
contract TestableFactory is CultFactory {
    function calculateAirdropCount(
        bytes32[] memory roots,
        uint32 percent
    ) external view returns (uint32) {
        return _calculateAirdropRecipientCount(roots, percent);
    }

    function authorizeUpgrade(address _newImpl) external onlyOwner {
        return _authorizeUpgrade(_newImpl);
    }
}