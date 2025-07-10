// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.23;

import "forge-std/Test.sol";
import "../src/BondingCurve.sol";

contract BondingCurveTest is Test {
    BondingCurve private bondingCurve;

    /// @dev Relative tolerance for assertApproxEqRel: 0.0000015% = 0.000000015
    uint256 private constant RELATIVE_TOLERANCE = 15_000_000_000;

    /// @dev Default values for concrete tests
    uint256 private constant BUY_SUPPLY     = 1e18;
    uint256 private constant BUY_TOKENS     = 5e18;
    uint256 private constant SELL_SUPPLY    = 10e18;
    uint256 private constant SELL_TOKENS    = 3e18;

    /// @dev Bounds for invariance fuzz
    uint256 private constant INV_MIN_SUPPLY = 1e18;
    uint256 private constant INV_MAX_SUPPLY = 1e24;
    uint256 private constant INV_MIN_TOKENS = 1e18;

    /// @dev Bounds for insufficient-liquidity fuzz
    uint256 private constant FUZZ_MAX_SUPPLY = 1e24;
    uint256 private constant FUZZ_MAX_EXCESS = 1e24;

    function setUp() public {
        bondingCurve = new BondingCurve();
    }

    // ======================================================================
    //                   Token Buy ↔ Eth Buy Invariance Tests
    // ======================================================================

    function test_TokenBuy_EthBuy_AreInverse() public view {
        uint256 ethRequired      = bondingCurve.getTokenBuyQuote(BUY_SUPPLY, BUY_TOKENS);
        uint256 tokensCalculated = bondingCurve.getEthBuyQuote(BUY_SUPPLY, ethRequired);

        assertApproxEqRel(tokensCalculated, BUY_TOKENS, RELATIVE_TOLERANCE);
    }

    function testFuzz_BuySell_Invariance(uint256 supply_, uint256 tokens_) public view {
        uint256 supply = bound(supply_, INV_MIN_SUPPLY, INV_MAX_SUPPLY);
        uint256 tokens = bound(tokens_, INV_MIN_TOKENS, supply);

        uint256 ethBack    = bondingCurve.getTokenBuyQuote(supply, tokens);
        uint256 tokensBack = bondingCurve.getEthBuyQuote(supply, ethBack);

        assertApproxEqRel(tokensBack, tokens, RELATIVE_TOLERANCE);
    }

    // ======================================================================
    //                   Token Sell ↔ Eth Sell Invariance Tests
    // ======================================================================

    function test_TokenSell_EthSell_AreInverse() public view {
        uint256 ethReturned      = bondingCurve.getTokenSellQuote(SELL_SUPPLY, SELL_TOKENS);
        uint256 tokensCalculated = bondingCurve.getEthSellQuote(SELL_SUPPLY, ethReturned);

        assertApproxEqRel(tokensCalculated, SELL_TOKENS, RELATIVE_TOLERANCE);
    }

    function testFuzz_SellBuy_Invariance(uint256 supply_, uint256 tokens_) public view {
        uint256 supply = bound(supply_, INV_MIN_SUPPLY * 2, INV_MAX_SUPPLY);
        uint256 tokens = bound(tokens_, INV_MIN_TOKENS, supply - 1);

        uint256 ethBack    = bondingCurve.getTokenSellQuote(supply, tokens);
        uint256 tokensBack = bondingCurve.getEthSellQuote(supply, ethBack);

        assertApproxEqRel(tokensBack, tokens, RELATIVE_TOLERANCE);
    }

    // ======================================================================
    //                        Error & Edge-Case Tests
    // ======================================================================

    function test_InsufficientLiquidity_Reverts() public {
        vm.expectRevert(BondingCurve.InsufficientLiquidity.selector);
        bondingCurve.getTokenSellQuote(BUY_SUPPLY, BUY_SUPPLY + 1);
    }

    function testFuzz_InsufficientLiquidity(uint256 supply_, uint256 excess_) public {
        uint256 supply = bound(supply_, 1, FUZZ_MAX_SUPPLY);
        uint256 tokens = supply + bound(excess_, 1, FUZZ_MAX_EXCESS);

        vm.expectRevert(BondingCurve.InsufficientLiquidity.selector);
        bondingCurve.getTokenSellQuote(supply, tokens);
    }

    // ======================================================================
    //                             Zero-Value Tests
    // ======================================================================

    /// @notice All quotes with zero order size should return zero
    function test_ZeroInputs_ReturnZero() public view {
        uint256 supply = 0;

        assertEq(bondingCurve.getTokenBuyQuote(supply, 0), 0);
        assertEq(bondingCurve.getEthBuyQuote(supply, 0), 0);
        assertEq(bondingCurve.getTokenSellQuote(supply, 0), 0);
        assertEq(bondingCurve.getEthSellQuote(supply, 0), 0);
    }

    // ======================================================================
    //                          Monotonicity Tests
    // ======================================================================

    /// @notice Cost to buy is non-decreasing in order size
    function testFuzz_BuyMonotonicity(
        uint256 supply_,
        uint256 x_,
        uint256 y_
    ) public view {
        uint256 supply = bound(supply_, INV_MIN_SUPPLY + 1, INV_MAX_SUPPLY);
        uint256 x = bound(x_, INV_MIN_TOKENS, supply - 1);
        uint256 y = bound(y_, x + 1, supply);

        uint256 ethX = bondingCurve.getTokenBuyQuote(supply, x);
        uint256 ethY = bondingCurve.getTokenBuyQuote(supply, y);

        assertTrue(ethX <= ethY);
    }

    /// @notice Return from sell is non-decreasing in order size
    function testFuzz_SellMonotonicity(
        uint256 supply_,
        uint256 x_,
        uint256 y_
    ) public view {
        uint256 supply = bound(supply_, INV_MIN_SUPPLY + 1, INV_MAX_SUPPLY);
        uint256 x = bound(x_, INV_MIN_TOKENS, supply - 1);
        uint256 y = bound(y_, x + 1, supply);

        uint256 ethX = bondingCurve.getTokenSellQuote(supply, x);
        uint256 ethY = bondingCurve.getTokenSellQuote(supply, y);

        assertTrue(ethX <= ethY);
    }

    // ======================================================================
    //                       Overflow-Boundary Tests
    // ======================================================================

    function test_Overflow_Reverts() public {
        uint256 big = type(uint256).max / 2;
        vm.expectRevert();
        bondingCurve.getTokenBuyQuote(big, big);
    }
}
