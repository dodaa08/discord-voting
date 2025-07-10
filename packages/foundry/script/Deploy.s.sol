// // SPDX-License-Identifier: MIT
// pragma solidity ^0.8.19;

// import "./DeployHelpers.s.sol";
// import "../contracts/YourContract.sol";
// import {Cult} from "../contracts/Cult.sol";
// import {CultFactory} from "../contracts/CultFactory.sol";
// import {CultFactoryProxy} from "../contracts/CultFactoryProxy.sol";

// contract DeployScript is ScaffoldETHDeploy {
//     function run() external {
//         // Deploy YourContract and export as usual

//         address CULT_RECS = 0x60187Bc4949eE2F01b507a9F77ad615093f44260;

//         // Deploy Cult
//         Cult cultImpl = new Cult(
//             CULT_RECS, // protocolFeeRecipient
//             0x861cFE36400580A699e09e9B95a19F1C9fdd255e, // protocolRewards
//             0x4200000000000000000000000000000000000006, // WETH
//             0x46A15B0b27311cedF172AB29E4f4766fbE7F4364, // nonfungiblePositionManager
//             0x1b81D678ffb9C0263b24A97847620C99d213eB14 // swapRouter
//         );
//         console.log("Cult Implementation Address:", address(cultImpl));

//         address bondingCurve = 0x8581C2a0F251d1f26b19167343A6782C6110aD44;

//         // Deploy CultFactory
//         CultFactory factoryImpl = new CultFactory(
//             address(cultImpl),
//             bondingCurve
//         );
//         console.log("CultFactory Address:", address(factoryImpl));

//         // Prepare initializer data for CultFactory
//         bytes memory initData = abi.encodeWithSelector(
//             CultFactory.initialize.selector,
//             CULT_RECS
//         );

//         // Deploy CultFactory (Proxy)
//         CultFactory factory = new CultFactoryProxy(address(factoryImpl), initData);
//         console.log("CultFactory Address:", address(factory));
//     }
// }
