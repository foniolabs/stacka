// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestNaira} from "../src/TestNaira.sol";
import {TokenizedFund} from "../src/TokenizedFund.sol";

interface Vm {
    function warp(uint256 timestamp) external;
    function prank(address caller) external;
    function readFile(string calldata path) external view returns (string memory);
    function parseJsonUint(string calldata json, string calldata key) external pure returns (uint256);
}

/// Cross-check: the contract must reproduce the numbers the Python model wrote to
/// conformance.json (see ../../crosscheck.py). Differences are logged as Compare events:
/// run `forge test --match-contract Conformance -vv` to see them.
contract Conformance {
    Vm internal constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    /// Allowed gap on money amounts: 0.000001 naira. The Python model rounds down to
    /// 0.00000001 naira at every step; the contract works to 18 decimals.
    uint256 internal constant TOLERANCE = 1e12;
    /// Market-maker sales: the Python model rounds the price to 0.00000001 and then
    /// applies it to amounts of about NGN 20,000 to 200,000, so amounts can differ by
    /// up to about 0.0002 naira. Allowed gap here: 0.001 naira.
    uint256 internal constant SALE_TOLERANCE = 1e15;
    uint256 internal constant N = 1e18;
    uint256 internal constant START = 361;       // a Monday, like Python day 0

    address internal constant MANAGER = address(0xA1);
    address internal constant TRUSTEE = address(0xA2);
    address internal constant MAKER = address(0xA3);
    address internal constant ADA = address(0xB1);
    address internal constant BOLA = address(0xB2);
    address internal constant CHIDI = address(0xB3);

    event Compare(string name, uint256 expected, uint256 actual, uint256 gap);

    TestNaira internal cash;
    TokenizedFund internal fund;
    string internal json;

    function setUp() public {
        json = vm.readFile("test/conformance.json");
        vm.warp(START * 1 days);
        cash = new TestNaira();
        fund = new TokenizedFund(address(cash), MANAGER, TRUSTEE, MAKER);
        address[3] memory people = [ADA, BOLA, CHIDI];
        for (uint256 i = 0; i < 3; i++) {
            vm.prank(MANAGER);
            fund.verify(people[i], true);
            cash.mint(people[i], 10_000_000 * N);
            vm.prank(people[i]);
            cash.approve(address(fund), type(uint256).max);
        }
        cash.mint(MAKER, 10_000_000 * N);
        vm.prank(MAKER);
        cash.approve(address(fund), type(uint256).max);
    }

    function exp(string memory key) internal view returns (uint256) {
        return vm.parseJsonUint(json, string.concat(".", key));
    }

    function money(string memory key, uint256 actual) internal {
        moneyWithin(key, actual, TOLERANCE);
    }

    function moneyWithin(string memory key, uint256 actual, uint256 tolerance) internal {
        uint256 e = exp(key);
        uint256 gap = e > actual ? e - actual : actual - e;
        emit Compare(key, e, actual, gap);
        require(gap <= tolerance, key);
    }

    function exact(string memory key, uint256 actual) internal {
        uint256 e = exp(key);
        emit Compare(key, e, actual, e > actual ? e - actual : actual - e);
        require(e == actual, key);
    }

    function subscribe(address who, uint256 naira) internal {
        vm.prank(who);
        fund.subscribe(naira * N);
    }

    function daysLater(uint256 n) internal {
        vm.warp(block.timestamp + n * 1 days);
    }

    function test_s1_the_seller_keeps_her_income() public {
        subscribe(ADA, 100_000);
        daysLater(40);
        vm.prank(ADA);
        fund.transfer(BOLA, 100_000 * N);
        money("amt_s1_ada_at_transfer", fund.pendingIncome(ADA));
        daysLater(50);
        money("amt_s1_ada_end", fund.pendingIncome(ADA));
        money("amt_s1_bola_end", fund.pendingIncome(BOLA));
    }

    function test_s2_penalty_shared_with_the_holders_who_stay() public {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 200_000);
        subscribe(CHIDI, 700_000);
        daysLater(10);
        vm.prank(ADA);
        fund.requestRedemption(100_000 * N);
        money("amt_s2_ada", fund.pendingIncome(ADA));
        money("amt_s2_bola", fund.pendingIncome(BOLA));
        money("amt_s2_chidi", fund.pendingIncome(CHIDI));
    }

    function test_s3_maker_cash_shared_between_sellers() public {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 200_000);
        subscribe(CHIDI, 700_000);
        vm.prank(MAKER);
        fund.fundMaker(60_000 * N);
        daysLater(31);
        uint256 adaBefore = cash.balanceOf(ADA);
        uint256 bolaBefore = cash.balanceOf(BOLA);
        vm.prank(ADA);
        uint256 a = fund.placeSellOrder(100_000 * N, 1e18, true);
        vm.prank(BOLA);
        uint256 b = fund.placeSellOrder(200_000 * N, 1e18, true);
        daysLater(1);
        fund.settleSales();
        (, , , , , uint256 fa, uint256 qa, , uint256 da, ) = fund.orders(a);
        (, , , , , uint256 fb, uint256 qb, , , ) = fund.orders(b);
        moneyWithin("amt_s3_ada_filled", fa, SALE_TOLERANCE);
        moneyWithin("amt_s3_bola_filled", fb, SALE_TOLERANCE);
        moneyWithin("amt_s3_ada_queued", qa, SALE_TOLERANCE);
        moneyWithin("amt_s3_bola_queued", qb, SALE_TOLERANCE);
        moneyWithin("amt_s3_discount", da, 1e10);  // 1e-8: the Python price is rounded down to 1e-8
        moneyWithin("amt_s3_ada_cash", cash.balanceOf(ADA) - adaBefore, SALE_TOLERANCE);
        moneyWithin("amt_s3_bola_cash", cash.balanceOf(BOLA) - bolaBefore, SALE_TOLERANCE);
        moneyWithin("amt_s3_maker_cash_left", fund.makerCash(), SALE_TOLERANCE);
    }

    function test_s4_a_large_day_gets_the_same_date() public {
        subscribe(ADA, 300);
        subscribe(BOLA, 700);
        vm.prank(ADA);
        fund.requestRedemption(100 * N);
        daysLater(1);
        vm.prank(ADA);
        fund.requestRedemption(50 * N);
        vm.prank(BOLA);
        fund.requestRedemption(200 * N);
        daysLater(1);
        fund.payDue();
        (, , , uint256 d0, ) = fund.queue(0);
        (, , , uint256 d1, ) = fund.queue(1);
        (, , , uint256 d2, ) = fund.queue(2);
        exact("s4_due_small", d0 - START);
        exact("s4_due_large_ada", d1 - START);
        exact("s4_due_large_bola", d2 - START);
    }

    function test_s5_short_fund_cash_is_shared() public {
        subscribe(ADA, 500_000);
        subscribe(BOLA, 500_000);
        // leave exactly the cash the Python model had on the payment day
        vm.prank(MANAGER);
        fund.moveToInvestments(1_000_000 * N - exp("amt_s5_cash_before_paying"));
        vm.prank(ADA);
        fund.requestRedemption(400_000 * N);
        vm.prank(BOLA);
        fund.requestRedemption(400_000 * N);
        daysLater(exp("s5_due"));
        uint256 adaBefore = cash.balanceOf(ADA);
        uint256 bolaBefore = cash.balanceOf(BOLA);
        fund.payDue();
        money("amt_s5_ada_paid", cash.balanceOf(ADA) - adaBefore);
        money("amt_s5_bola_paid", cash.balanceOf(BOLA) - bolaBefore);
    }
}
