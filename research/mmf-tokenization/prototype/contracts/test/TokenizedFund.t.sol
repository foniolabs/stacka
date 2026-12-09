// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TestNaira} from "../src/TestNaira.sol";
import {TokenizedFund} from "../src/TokenizedFund.sol";

/// Foundry cheat codes, declared here so the project needs no outside library.
interface Vm {
    function warp(uint256 timestamp) external;
    function prank(address caller) external;
    function expectRevert(bytes calldata message) external;
}

/// Tests for the three safeguards, mirroring ../../test_mmf_model.py.
contract TokenizedFundTest {
    Vm internal constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    uint256 internal constant N = 1e18;
    address internal constant MANAGER = address(0xA1);
    address internal constant TRUSTEE = address(0xA2);
    address internal constant MAKER = address(0xA3);
    address internal constant ADA = address(0xB1);
    address internal constant BOLA = address(0xB2);
    address internal constant CHIDI = address(0xB3);

    TestNaira internal cash;
    TokenizedFund internal fund;

    function setUp() public {
        vm.warp(361 days);                  // day 361 is a Monday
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
        cash.mint(MANAGER, 100_000_000 * N);
        vm.prank(MANAGER);
        cash.approve(address(fund), type(uint256).max);
    }

    // ------------------------------------------------------------ helpers
    function subscribe(address who, uint256 naira) internal {
        vm.prank(who);
        fund.subscribe(naira * N);
    }

    function daysLater(uint256 n) internal {
        vm.warp(block.timestamp + n * 1 days);
    }

    function fundMaker(uint256 naira) internal {
        vm.prank(MAKER);
        fund.fundMaker(naira * N);
    }

    function sell(address who, uint256 naira, uint256 limit, bool queueRest) internal returns (uint256 id) {
        vm.prank(who);
        id = fund.placeSellOrder(naira * N, limit, queueRest);
    }

    function order(uint256 id) internal view returns (uint256 filled, uint256 queued, uint256 kept, uint256 discount, uint8 status) {
        (, , , , , filled, queued, kept, discount, status) = fund.orders(id);
    }

    function approx(uint256 a, uint256 b, uint256 tolerance, string memory what) internal pure {
        uint256 d = a > b ? a - b : b - a;
        require(d <= tolerance, what);
    }

    function earnedOn(uint256 naira, uint256 numberOfDays) internal pure returns (uint256) {
        return (naira * N * 17 * numberOfDays) / (100 * 365);
    }

    function paused(string memory reason, uint256 businessDays) internal {
        vm.prank(MANAGER);
        fund.signPause(reason, businessDays);
        vm.prank(TRUSTEE);
        fund.signPause(reason, businessDays);
    }

    function cashBooksBalance() internal view {
        require(cash.balanceOf(address(fund)) == fund.treasury() + fund.makerCash(), "cash books differ");
    }

    // ------------------------------------------------------------ the seller keeps their income
    function test_ada_keeps_her_40_days() public {
        subscribe(ADA, 100_000);
        daysLater(40);
        vm.prank(ADA);
        fund.transfer(BOLA, 100_000 * N);
        approx(fund.earnedUnpaid(ADA), earnedOn(100_000, 40), 1e12, "ada's income");
        daysLater(50);
        approx(fund.pendingIncome(BOLA), earnedOn(100_000, 50), 1e12, "bola's income");
        vm.prank(MANAGER);
        fund.returnFromInvestments(10_000 * N);
        uint256 before = cash.balanceOf(ADA);
        vm.prank(ADA);
        fund.claimIncome();
        approx(cash.balanceOf(ADA) - before, earnedOn(100_000, 40), 1e12, "ada was paid");
        cashBooksBalance();
    }

    // ------------------------------------------------------------ safeguard 1: the penalty
    function penaltyChecks(uint256 held) internal view {
        uint256 earned = earnedOn(100_000, held);
        approx(fund.earnedUnpaid(ADA), (earned * 75) / 100, 1e12, "ada keeps three quarters");
        uint256 bolaExpected = earnedOn(900_000, held) + (earned * 25) / 100;
        approx(fund.pendingIncome(BOLA), bolaExpected, 1e12, "the holder who stayed receives the penalty");
    }

    function test_penalty_when_redeeming() public {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 900_000);
        daysLater(10);
        vm.prank(ADA);
        fund.requestRedemption(100_000 * N);
        penaltyChecks(10);
    }

    function test_penalty_when_transferring() public {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 900_000);
        daysLater(10);
        vm.prank(ADA);
        fund.transfer(BOLA, 100_000 * N);
        // bola's new lot starts after the penalty, so only the old lot shares it
        approx(fund.earnedUnpaid(ADA), (earnedOn(100_000, 10) * 75) / 100, 1e12, "ada keeps three quarters");
        approx(fund.pendingIncome(BOLA), earnedOn(900_000, 10) + (earnedOn(100_000, 10) * 25) / 100, 1e12, "bola shares it");
    }

    function test_penalty_when_selling_to_the_maker() public {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 900_000);
        fundMaker(200_000);
        daysLater(9);
        sell(ADA, 100_000, 1e18, true);
        daysLater(1);
        fund.settleSales();
        penaltyChecks(10);
    }

    function test_no_penalty_from_day_30() public {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 900_000);
        daysLater(30);
        vm.prank(ADA);
        fund.requestRedemption(100_000 * N);
        approx(fund.earnedUnpaid(ADA), earnedOn(100_000, 30), 1e12, "ada keeps all of it");
    }

    function test_receivers_clock_restarts() public {
        subscribe(ADA, 100_000);
        subscribe(CHIDI, 900_000);
        daysLater(60);
        vm.prank(ADA);
        fund.transfer(BOLA, 100_000 * N);
        daysLater(5);
        vm.prank(BOLA);
        fund.requestRedemption(100_000 * N);
        approx(fund.earnedUnpaid(BOLA), (earnedOn(100_000, 5) * 75) / 100, 1e12, "bola is charged");
    }

    // ------------------------------------------------------------ safeguard 2: the pause
    function test_pause_stops_every_way_in_and_out() public {
        subscribe(ADA, 100_000);
        fundMaker(50_000);
        paused("bank default under review", 5);
        vm.expectRevert(bytes("paused"));
        vm.prank(ADA);
        fund.transfer(BOLA, 1 * N);
        vm.expectRevert(bytes("paused"));
        vm.prank(ADA);
        fund.placeSellOrder(1 * N, 1e18, true);
        vm.expectRevert(bytes("paused"));
        vm.prank(ADA);
        fund.requestRedemption(1 * N);
        vm.expectRevert(bytes("paused"));
        vm.prank(BOLA);
        fund.subscribe(1 * N);
    }

    function test_pause_needs_both_parties_the_same_reason_and_sane_limits() public {
        vm.prank(MANAGER);
        fund.signPause("review", 5);
        require(!fund.paused(), "one signature must not pause");
        vm.prank(TRUSTEE);
        fund.signPause("something else", 5);
        require(!fund.paused(), "different reasons must not pause");
        vm.prank(TRUSTEE);
        fund.signPause("review", 5);
        require(fund.paused(), "both agreeing must pause");
    }

    function test_pause_rejects_bad_input() public {
        vm.expectRevert(bytes("reason required"));
        vm.prank(MANAGER);
        fund.signPause("", 5);
        vm.expectRevert(bytes("bad length"));
        vm.prank(MANAGER);
        fund.signPause("review", 11);
        vm.expectRevert(bytes("not authorised"));
        vm.prank(ADA);
        fund.signPause("review", 5);
    }

    function test_pause_ends_by_itself_and_income_continues() public {
        subscribe(ADA, 100_000);
        paused("review", 5);
        daysLater(7);
        require(!fund.paused(), "the pause must end");
        approx(fund.pendingIncome(ADA), earnedOn(100_000, 7), 1e12, "income kept accruing");
    }

    function test_requests_accepted_before_a_pause_are_still_paid() public {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 900_000);
        vm.prank(ADA);
        fund.requestRedemption(100_000 * N);
        paused("review", 10);
        daysLater(8);
        require(fund.paused(), "still paused");
        uint256 before = cash.balanceOf(ADA);
        fund.payDue();
        require(cash.balanceOf(ADA) - before == 100_000 * N, "ada must be paid");
    }

    function test_pause_cancels_waiting_orders() public {
        subscribe(ADA, 100_000);
        fundMaker(50_000);
        uint256 id = sell(ADA, 100_000, 1e18, true);
        paused("review", 5);
        (, , uint256 kept, , uint8 status) = order(id);
        require(status == 2 && kept == 100_000 * N, "order must be cancelled");
        require(fund.reserved(ADA) == 0 && fund.balanceOf(ADA) == 100_000 * N, "units must be free");
    }

    // ------------------------------------------------------------ safeguard 3: the market maker's cash
    function makerFund() internal {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 900_000);
        fundMaker(40_000);
        daysLater(31);
    }

    function test_part_filled_and_the_rest_queued() public {
        makerFund();
        uint256 id = sell(ADA, 100_000, 1e18, true);
        daysLater(1);
        fund.settleSales();
        (uint256 filled, uint256 queued, , uint256 discount, uint8 status) = order(id);
        require(status == 1, "settled");
        require(filled < 100_000 * N && filled > 0, "part filled");
        require(filled + queued == 100_000 * N, "nothing lost");
        require(fund.makerCash() < 1e16, "maker is out of cash");
        daysLater(14);
        uint256 before = cash.balanceOf(ADA);
        fund.payDue();
        approx(cash.balanceOf(ADA) - before, queued, 1e12, "queued part paid by the fund");
        require(discount >= fund.MAKER_BASE() && discount <= fund.MAKER_MAX(), "price within limits");
        cashBooksBalance();
    }

    function test_an_empty_maker_does_not_fail() public {
        subscribe(BOLA, 900_000);
        daysLater(31);
        uint256 id = sell(BOLA, 1_000, 1e18, true);
        daysLater(1);
        fund.settleSales();
        (uint256 filled, uint256 queued, , , ) = order(id);
        require(filled == 0 && queued == 1_000 * N, "all queued");
    }

    function test_the_maker_refills_after_redeeming() public {
        makerFund();
        sell(ADA, 100_000, 1e18, true);
        daysLater(1);
        fund.settleSales();
        fund.redeemMakerInventory();
        daysLater(14);
        fund.payDue();
        require(fund.makerCash() > 39_000 * N, "maker cash refilled");
    }

    function test_a_seller_can_refuse_the_price() public {
        makerFund();
        uint256 id = sell(ADA, 100_000, 0.001e18, false);
        daysLater(1);
        fund.settleSales();
        (uint256 filled, , uint256 kept, , ) = order(id);
        require(filled == 0 && kept == 100_000 * N, "refused");
        require(fund.balanceOf(ADA) == 100_000 * N, "units untouched");
    }

    function sharedChecks(uint256 adaId, uint256 bolaId) internal view {
        (uint256 a, , , uint256 da, ) = order(adaId);
        (uint256 b, , , uint256 db, ) = order(bolaId);
        require(da == db, "same price");
        uint256 diff = b > 2 * a ? b - 2 * a : 2 * a - b;
        require(diff <= 1e6, "same fraction of each order");
    }

    function sharedSetup() internal {
        subscribe(ADA, 100_000);
        subscribe(BOLA, 200_000);
        subscribe(CHIDI, 700_000);
        fundMaker(60_000);
        daysLater(31);
    }

    function test_cash_is_shared_when_ada_ordered_first() public {
        sharedSetup();
        uint256 a = sell(ADA, 100_000, 1e18, true);
        uint256 b = sell(BOLA, 200_000, 1e18, true);
        daysLater(1);
        fund.settleSales();
        sharedChecks(a, b);
    }

    function test_cash_is_shared_when_bola_ordered_first() public {
        sharedSetup();
        uint256 b = sell(BOLA, 200_000, 1e18, true);
        uint256 a = sell(ADA, 100_000, 1e18, true);
        daysLater(1);
        fund.settleSales();
        sharedChecks(a, b);
    }

    function test_nothing_moves_before_the_cut_off() public {
        sharedSetup();
        uint256 before = cash.balanceOf(ADA);
        sell(ADA, 100_000, 1e18, true);
        fund.settleSales();                 // same day: not settled yet
        require(fund.balanceOf(ADA) == 100_000 * N && cash.balanceOf(ADA) == before, "must wait for the cut-off");
    }

    function test_ordered_units_cannot_be_used_twice() public {
        sharedSetup();
        sell(ADA, 100_000, 1e18, true);
        vm.expectRevert(bytes("not enough free units"));
        vm.prank(ADA);
        fund.transfer(BOLA, 1);
        vm.expectRevert(bytes("not enough free units"));
        vm.prank(ADA);
        fund.requestRedemption(1);
        vm.expectRevert(bytes("not enough free units"));
        vm.prank(ADA);
        fund.placeSellOrder(1, 1e18, true);
    }

    function test_one_seller_refusing_leaves_more_for_the_others() public {
        sharedSetup();
        uint256 fussy = sell(ADA, 100_000, 0, false);
        uint256 other = sell(BOLA, 200_000, 1e18, true);
        daysLater(1);
        fund.settleSales();
        (uint256 f1, , , , ) = order(fussy);
        (uint256 f2, , , , ) = order(other);
        require(f1 == 0, "fussy seller not filled");
        require(f2 > 59_000 * N, "the other seller gets nearly all the cash");
    }

    function test_the_price_worsens_as_cash_runs_down() public {
        makerFund();
        uint256 first = fund.makerDiscount(1_000 * N);
        sell(ADA, 30_000, 1e18, true);
        daysLater(1);
        fund.settleSales();
        require(fund.makerDiscount(1_000 * N) > first, "price must worsen");
        require(fund.makerDiscount(type(uint128).max) <= fund.MAKER_MAX(), "capped at 2%");
    }

    // ------------------------------------------------------------ redemption queue
    function test_a_large_day_of_requests_gets_the_same_terms() public {
        subscribe(ADA, 300);
        subscribe(BOLA, 700);
        uint256 day0 = fund.today();
        vm.prank(ADA);
        fund.requestRedemption(100 * N);
        daysLater(1);
        fund.payDue();
        (, , , uint256 smallDue, ) = fund.queue(0);
        require(smallDue == fund.businessDaysAhead(5, day0), "five business days");
        vm.prank(ADA);
        fund.requestRedemption(50 * N);
        vm.prank(BOLA);
        fund.requestRedemption(200 * N);
        daysLater(1);
        fund.payDue();
        (, , , uint256 d1, ) = fund.queue(1);
        (, , , uint256 d2, ) = fund.queue(2);
        require(d1 == d2, "same day, same date");
        require(d1 == fund.businessDaysAhead(10, day0 + 1), "ten business days");
    }

    function test_a_later_subscription_cannot_change_yesterdays_large_test() public {
        subscribe(ADA, 300);
        subscribe(BOLA, 700);
        uint256 day0 = fund.today();
        vm.prank(ADA);
        fund.requestRedemption(250 * N);        // exactly 25% of net assets: large
        daysLater(1);
        subscribe(CHIDI, 1_000_000);            // would hide it if the test ran late
        (, , , uint256 due, ) = fund.queue(0);
        require(due == fund.businessDaysAhead(10, day0), "must keep the long date");
    }

    function test_short_fund_cash_is_shared_too() public {
        subscribe(ADA, 500_000);
        subscribe(BOLA, 500_000);
        vm.prank(MANAGER);
        fund.moveToInvestments(900_000 * N);
        vm.prank(ADA);
        fund.requestRedemption(400_000 * N);
        vm.prank(BOLA);
        fund.requestRedemption(400_000 * N);
        daysLater(15);
        uint256 a = cash.balanceOf(ADA);
        uint256 b = cash.balanceOf(BOLA);
        fund.payDue();
        uint256 gotA = cash.balanceOf(ADA) - a;
        uint256 gotB = cash.balanceOf(BOLA) - b;
        require(gotA > 0 && gotA < 400_000 * N, "part paid");
        approx(gotA, gotB, 1, "same fraction for both");
        cashBooksBalance();
    }

    function test_the_manager_must_leave_a_liquid_floor() public {
        subscribe(ADA, 1_000_000);
        vm.expectRevert(bytes("below liquid floor"));
        vm.prank(MANAGER);
        fund.moveToInvestments(950_000 * N);
    }

    // ------------------------------------------------------------ other guards
    function test_an_unverified_receiver_is_refused() public {
        subscribe(ADA, 100);
        vm.expectRevert(bytes("receiver not verified"));
        vm.prank(ADA);
        fund.transfer(address(0xDEAD), 1 * N);
    }

    function test_cannot_sell_more_than_held_or_zero() public {
        subscribe(ADA, 100);
        vm.expectRevert(bytes("not enough free units"));
        vm.prank(ADA);
        fund.transfer(BOLA, 101 * N);
        vm.expectRevert(bytes("zero amount"));
        vm.prank(ADA);
        fund.requestRedemption(0);
    }

    function test_only_the_manager_changes_the_rules() public {
        vm.expectRevert(bytes("manager only"));
        vm.prank(ADA);
        fund.verify(ADA, false);
        vm.expectRevert(bytes("manager only"));
        vm.prank(ADA);
        fund.setRate(0.5e18);
    }

    // ------------------------------------------------------------ the books balance through a mixed month
    function test_books_balance_through_a_mixed_month() public {
        subscribe(ADA, 1_000_000);
        subscribe(BOLA, 1_000_000);
        subscribe(CHIDI, 1_000_000);
        fundMaker(200_000);
        address[3] memory people = [ADA, BOLA, CHIDI];
        for (uint256 d = 0; d < 45; d++) {
            address p = people[d % 3];
            address q = people[(d + 1) % 3];
            uint256 free = fund.balanceOf(p) - fund.reserved(p);
            if (free > 20_000 * N) {
                if (d % 3 == 0) {
                    vm.prank(p);
                    fund.transfer(q, 7_000 * N);
                } else if (d % 3 == 1) {
                    vm.prank(p);
                    fund.placeSellOrder(9_000 * N, 1e18, true);
                } else {
                    vm.prank(p);
                    fund.requestRedemption(4_000 * N);
                }
            }
            daysLater(1);
            fund.settleSales();
            fund.payDue();
            fund.redeemMakerInventory();
            cashBooksBalance();
            uint256 sum = fund.balanceOf(ADA) + fund.balanceOf(BOLA) + fund.balanceOf(CHIDI) + fund.balanceOf(MAKER);
            require(sum == fund.totalSupply(), "units differ from supply");
        }
    }
}
