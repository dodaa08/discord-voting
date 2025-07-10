// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IUniswapV3Pool} from "../../src/interfaces/IUniswapV3Pool.sol";

contract MockUniswapV3Pool is IUniswapV3Pool {
    uint256 private _feeGrowthGlobal0X128;
    uint256 private _feeGrowthGlobal1X128;
    address private _token0;
    address private _token1;

    // Slot0 state
    uint160 private _sqrtPriceX96;
    int24 private _tick;
    uint16 private _observationIndex;
    uint16 private _observationCardinality;
    uint16 private _observationCardinalityNext;
    uint8 private _feeProtocol;
    bool private _unlocked;

    // Swap stub return values
    int256 private _swapAmount0;
    int256 private _swapAmount1;

    /// @notice Allows setting fee growth globals for testing
    function setFeeGrowthGlobals(uint256 fg0, uint256 fg1) external {
        _feeGrowthGlobal0X128 = fg0;
        _feeGrowthGlobal1X128 = fg1;
    }

    function feeGrowthGlobal0X128() external view override returns (uint256) {
        return _feeGrowthGlobal0X128;
    }

    function feeGrowthGlobal1X128() external view override returns (uint256) {
        return _feeGrowthGlobal1X128;
    }

    /// @notice Allows setting token addresses for testing
    function setTokens(address token0Address, address token1Address) external {
        _token0 = token0Address;
        _token1 = token1Address;
    }

    function token0() external view override returns (address) {
        return _token0;
    }

    function token1() external view override returns (address) {
        return _token1;
    }

    /// @notice Allows configuring the next swap return values
    function setNextSwapResult(int256 amount0, int256 amount1) external {
        _swapAmount0 = amount0;
        _swapAmount1 = amount1;
    }

    function swap(
        address /*recipient*/,
        bool /*zeroForOne*/,
        int256 /*amountSpecified*/,
        uint160 /*sqrtPriceLimitX96*/,
        bytes memory /*data*/
    ) external override returns (int256 amount0, int256 amount1) {
        // Return preconfigured swap results
        return (_swapAmount0, _swapAmount1);
    }

    /// @notice Allows setting slot0 state variables for testing
    function setSlot0(
        uint160 sqrtPriceX96_,
        int24 tick_,
        uint16 observationIndex_,
        uint16 observationCardinality_,
        uint16 observationCardinalityNext_,
        uint8 feeProtocol_,
        bool unlocked_
    ) external {
        _sqrtPriceX96 = sqrtPriceX96_;
        _tick = tick_;
        _observationIndex = observationIndex_;
        _observationCardinality = observationCardinality_;
        _observationCardinalityNext = observationCardinalityNext_;
        _feeProtocol = feeProtocol_;
        _unlocked = unlocked_;
    }

    function slot0() external view override returns (Slot0 memory) {
        return Slot0({
            sqrtPriceX96: _sqrtPriceX96,
            tick: _tick,
            observationIndex: _observationIndex,
            observationCardinality: _observationCardinality,
            observationCardinalityNext: _observationCardinalityNext,
            feeProtocol: _feeProtocol,
            unlocked: _unlocked
        });
    }
}