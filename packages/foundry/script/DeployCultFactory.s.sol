// // SPDX-License-Identifier: MIT
// pragma solidity ^0.8.23;

// import "forge-std/Script.sol";
// import {CultFactoryImpl} from "../contracts/CultFactoryImpl.sol";
// import {CultFactory} from "../contracts/CultFactory.sol";
// import {Cult} from "../contracts/Cult.sol";
// //   Cult Implementation Address: 0x2755BB2E4e50dFE497Ce28A742dA8B40F3E32Eda
// //   CultFactoryImpl Address: 0x7b4aEce47D373115D30FA8706ceF275D9346072f
// //   CultFactory Address: 0x307Eea3FF1657222cedfe9839a2b16059D600934
// contract DeployCultFactory is Script {
//     function run() public {
//         vm.startBroadcast();

//         address CULT_RECS = 0x60187Bc4949eE2F01b507a9F77ad615093f44260; // CultRecs multisig wallet

//         // Constructor addresses
//         address protocolFeeRecipient = CULT_RECS;
//         address protocolRewards = 0x861cFE36400580A699e09e9B95a19F1C9fdd255e; // Base Sepolia ProtocolRewards
//         address weth = 0x4200000000000000000000000000000000000006; // Base Sepolia WETH
//         address nonfungiblePositionManager = 0x46A15B0b27311cedF172AB29E4f4766fbE7F4364; // Base Sepolia NonfungiblePositionManager
//         address swapRouter = 0x1b81D678ffb9C0263b24A97847620C99d213eB14; // Base Sepolia Swap Router

//         // Deploy implementation contracts
//         Cult impl = new Cult(
//             protocolFeeRecipient,
//             protocolRewards,
//             weth,
//             nonfungiblePositionManager,
//             swapRouter
//         );
//         console.log("Cult Implementation Address:", address(impl));

//         address bondingCurve = 0x8581C2a0F251d1f26b19167343A6782C6110aD44;

//         // Deploy factory implementation
//         CultFactoryImpl factoryImpl = new CultFactoryImpl(
//             address(impl),
//             bondingCurve
//         );
//         console.log("CultFactoryImpl Address:", address(factoryImpl));

//         // Initialize implementation
//         bytes memory initData = abi.encodeWithSelector(
//             CultFactoryImpl.initialize.selector,
//             CULT_RECS // defaultOwner
//         );

//         // Deploy factory
//         CultFactory factory = new CultFactory(address(factoryImpl), initData); // Store the factory instance
//         console.log("CultFactory Address:", address(factory));

//         vm.stopBroadcast();
//     }
// }
