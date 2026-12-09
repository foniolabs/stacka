// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestNaira} from "../src/TestNaira.sol";
import {PlaygroundFund} from "../src/PlaygroundFund.sol";

interface Vm {
    function startBroadcast() external;
    function stopBroadcast() external;
}

/// Deploys the shared playground. TEST NETWORKS ONLY. The three role addresses are
/// placeholders nobody controls: in the playground anyone acts as manager, trustee or maker.
contract DeployPlayground {
    Vm internal constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function run() external returns (TestNaira naira, PlaygroundFund fund) {
        vm.startBroadcast();
        naira = new TestNaira();
        fund = new PlaygroundFund(address(naira), address(0xA11CE01), address(0xA11CE02), address(0xA11CE03));
        vm.stopBroadcast();
    }
}
