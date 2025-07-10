// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {INonfungiblePositionManager} from "../../src/interfaces/INonfungiblePositionManager.sol";
import {IERC721Receiver} from "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import {IERC721} from "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import {MockUniswapV3Pool} from "./MockUniswapV3Pool.sol";

/// @title Mock NonfungiblePositionManager backed by MockUniswapV3Pool
/// @notice Deploys & initializes per‐pair pool mocks and mints/fetches positions against them.
contract MockNonFungiblePositionManager is INonfungiblePositionManager {
    struct Position {
        address pool;
        address token0;
        address token1;
        uint24 fee;
        int24 tickLower;
        int24 tickUpper;
        uint128 liquidity;
        uint128 tokensOwed0;
        uint128 tokensOwed1;
    }

    uint256 public nextTokenId;
    mapping(uint256 => Position) private _positions;
    mapping(uint256 => address) private _owners;
    mapping(uint256 => address) private _tokenApprovals;
    // pool key => pool address
    mapping(bytes32 => address) public pools;

    /// @notice Create or return existing MockUniswapV3Pool for given key
    function createAndInitializePoolIfNecessary(
        address token0,
        address token1,
        uint24 fee,
        uint160 sqrtPriceX96
    ) external payable override returns (address pool) {
        bytes32 key = keccak256(abi.encodePacked(token0, token1, fee));
        pool = pools[key];
        if (pool == address(0)) {
            // deploy new pool mock
            MockUniswapV3Pool p = new MockUniswapV3Pool();
            p.setTokens(token0, token1);
            // initialize with price, leave other slot0 fields at zero
            p.setSlot0({
                sqrtPriceX96_: sqrtPriceX96,
                tick_: 0,
                observationIndex_: 0,
                observationCardinality_: 0,
                observationCardinalityNext_: 0,
                feeProtocol_: 0,
                unlocked_: true
            });
            pools[key] = address(p);
            pool = address(p);
        }
        return pool;
    }

    function mint(MintParams calldata params)
        external
        payable
        override
        returns (
            uint256 tokenId,
            uint128 liquidity,
            uint256 amount0,
            uint256 amount1
        )
    {
        // get or create pool
        address poolAddr = this.createAndInitializePoolIfNecessary{
            value: msg.value
        }(
            params.token0,
            params.token1,
            params.fee,
            /* sqrtPriceX96 */ 0
        );

        tokenId = ++nextTokenId;
        // for simplicity, liquidity = sum of desired amounts
        liquidity = uint128(params.amount0Desired + params.amount1Desired);
        amount0 = params.amount0Desired;
        amount1 = params.amount1Desired;

        _positions[tokenId] = Position({
            pool: poolAddr,
            token0: params.token0,
            token1: params.token1,
            fee: params.fee,
            tickLower: params.tickLower,
            tickUpper: params.tickUpper,
            liquidity: liquidity,
            tokensOwed0: 0,
            tokensOwed1: 0
        });
        _owners[tokenId] = params.recipient;

        return (tokenId, liquidity, amount0, amount1);
    }

    function collect(CollectParams calldata params)
        external
        payable
        override
        returns (uint256 amount0, uint256 amount1)
    {
        Position storage pos = _positions[params.tokenId];
        require(_owners[params.tokenId] != address(0), "Invalid tokenId");

        // pull feeGrowth from the pool mock
        MockUniswapV3Pool pool = MockUniswapV3Pool(pos.pool);
        // For testing, we simply cap out at the max requested
        amount0 = params.amount0Max;
        amount1 = params.amount1Max;

        // update owed
        pos.tokensOwed0 = pos.tokensOwed0 > amount0 ? pos.tokensOwed0 - uint128(amount0) : 0;
        pos.tokensOwed1 = pos.tokensOwed1 > amount1 ? pos.tokensOwed1 - uint128(amount1) : 0;

        emit Collect(params.tokenId, params.recipient, amount0, amount1);
        return (amount0, amount1);
    }

    function positions(uint256 tokenId)
        external
        view
        override
        returns (
            uint96 nonce,
            address operator,
            address token0,
            address token1,
            uint24 fee,
            int24 tickLower,
            int24 tickUpper,
            uint128 liquidity,
            uint256 feeGrowthInside0LastX128,
            uint256 feeGrowthInside1LastX128,
            uint128 tokensOwed0,
            uint128 tokensOwed1
        )
    {
        Position storage pos = _positions[tokenId];
        require(_owners[tokenId] != address(0), "Invalid tokenId");
        return (
            0,
            address(0),
            pos.token0,
            pos.token1,
            pos.fee,
            pos.tickLower,
            pos.tickUpper,
            pos.liquidity,
            0,
            0,
            pos.tokensOwed0,
            pos.tokensOwed1
        );
    }

    function approve(address to, uint256 tokenId) external override {
        require(_owners[tokenId] == msg.sender, "Not owner");
        _tokenApprovals[tokenId] = to;
    }

    function ownerOf(uint256 tokenId) external view override returns (address) {
        address owner = _owners[tokenId];
        require(owner != address(0), "Nonexistent token");
        return owner;
    }

    function transferFrom(address from, address to, uint256 tokenId) external override {
        require(
            msg.sender == from || msg.sender == _tokenApprovals[tokenId],
            "Not authorized"
        );
        require(_owners[tokenId] == from, "Wrong owner");
        _owners[tokenId] = to;
    }

    function safeTransferFrom(
        address from,
        address to,
        uint256 tokenId,
        bytes calldata /* data */
    ) external override {
        IERC721(address(this)).transferFrom(from, to, tokenId);
    }
}
