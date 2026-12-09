// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestNaira} from "../src/TestNaira.sol";
import {TokenizedFund} from "../src/TokenizedFund.sol";

interface Vm {
    function startBroadcast() external;
    function stopBroadcast() external;
    function envAddress(string calldata name) external view returns (address);
}

/// Deploys the pretend-naira token and the fund. TEST NETWORKS ONLY.
/// Set MANAGER, TRUSTEE and MAKER (three different addresses) before running.
contract Deploy {
    Vm internal constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function run() external returns (TestNaira naira, TokenizedFund fund) {
        address manager = vm.envAddress("MANAGER");
        address trustee = vm.envAddress("TRUSTEE");
        address maker = vm.envAddress("MAKER");
        vm.startBroadcast();
        naira = new TestNaira();
        fund = new TokenizedFund(address(naira), manager, trustee, maker);
        vm.stopBroadcast();
    }
}
