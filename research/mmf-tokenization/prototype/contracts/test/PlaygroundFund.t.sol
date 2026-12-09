// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestNaira} from "../src/TestNaira.sol";
import {PlaygroundFund} from "../src/PlaygroundFund.sol";

interface Vm {
    function warp(uint256 timestamp) external;
    function prank(address caller) external;
    function expectRevert(bytes calldata message) external;
}

contract PlaygroundFundTest {
    Vm internal constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    uint256 internal constant N = 1e18;
    address internal constant ADA = address(0xB1);
    address internal constant BOLA = address(0xB2);
    TestNaira internal cash;
    PlaygroundFund internal fund;

    function setUp() public {
        vm.warp(361 days);
        cash = new TestNaira();
        fund = new PlaygroundFund(address(cash), address(0xA11CE01), address(0xA11CE02), address(0xA11CE03));
        address[2] memory p = [ADA, BOLA];
        for (uint256 i = 0; i < 2; i++) {
            cash.mint(p[i], 10_000_000 * N);
            vm.prank(p[i]);
            cash.approve(address(fund), type(uint256).max);
            vm.prank(p[i]);
            fund.joinAsHolder();
        }
    }

    function test_the_clock_moves_and_the_penalty_ends() public {
        vm.prank(ADA);
        fund.subscribe(100_000 * N);
        vm.prank(BOLA);
        fund.subscribe(900_000 * N);
        fund.advanceDays(10);
        vm.prank(ADA);
        fund.requestRedemption(50_000 * N);
        require(fund.earnedUnpaid(ADA) > 0 && fund.pendingIncome(BOLA) > 0, "income accrued");
        uint256 withPenalty = fund.earnedUnpaid(ADA);
        fund.advanceDays(30);
        vm.prank(ADA);
        fund.requestRedemption(50_000 * N);
        // second half held 40 days: no penalty, so it earns more than 4x the first half's net
        require(fund.earnedUnpaid(ADA) - withPenalty > withPenalty * 4, "no penalty after day 30");
    }

    function test_anyone_can_run_a_two_party_pause() public {
        vm.prank(ADA);
        fund.playSignPauseAsManager("test", 3);
        require(!fund.paused(), "one signature must not pause");
        vm.prank(BOLA);
        fund.playSignPauseAsTrustee("test", 3);
        require(fund.paused(), "both signatures pause");
        fund.advanceDays(5);
        require(!fund.paused(), "ends by itself");
    }

    function test_the_clock_has_limits() public {
        vm.expectRevert(bytes("1 to 60 days"));
        fund.advanceDays(0);
        vm.expectRevert(bytes("1 to 60 days"));
        fund.advanceDays(61);
    }
}
