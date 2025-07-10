// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Simple ERC20 mock with optional transfer disabling
contract MockToken is ERC20 {
    /// @notice When true, all transfers will revert
    bool public transferDisabled;

    /// @param name_ Token name
    /// @param symbol_ Token symbol
    /// @param disableTransfers If true, transfer() and transferFrom() will return false
    constructor(
        string memory name_,
        string memory symbol_,
        bool disableTransfers
    ) ERC20(name_, symbol_) {
        transferDisabled = disableTransfers;
    }

    /// @notice Mint tokens for testing
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }

    /// @notice Override transfer to respect transferDisabled flag
    function transfer(address to, uint256 amount)
        public
        override
        returns (bool)
    {
        if (transferDisabled) {
            return false;
        }
        return super.transfer(to, amount);
    }
}

/// @notice Contract that cannot receive ETH (no receive/fallback)
contract NonPayableContract {
    // Intentionally empty
}

